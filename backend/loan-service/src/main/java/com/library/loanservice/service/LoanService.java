package com.library.loanservice.service;

import com.library.loanservice.dto.BookResponse;
import com.library.loanservice.dto.LoanRequest;
import com.library.loanservice.dto.LoanResponse;
import com.library.loanservice.dto.UserResponse;
import com.library.loanservice.exception.*;
import com.library.loanservice.feign.BookServiceClient;
import com.library.loanservice.feign.UserServiceClient;
import com.library.loanservice.model.Loan;
import com.library.loanservice.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoanService {

    private final LoanRepository loanRepository;
    private final BookServiceClient bookServiceClient;
    private final UserServiceClient userServiceClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    
    @Value("${loan.max-loan-days:30}")
    private int maxLoanDays;
    
    @Value("${loan.max-renewals:2}")
    private int maxRenewals;
    
    @Value("${loan.fine-per-day:0.50}")
    private double finePerDay;
    
    private static final String LOAN_EVENTS_TOPIC = "loan-events";

    @Transactional
    public LoanResponse createLoan(LoanRequest loanRequest) {
        // Verify user exists
        UserResponse user;
        try {
            user = userServiceClient.getUserById(loanRequest.getUserId());
        } catch (Exception e) {
            throw new UserNotFoundException("User not found with id: " + loanRequest.getUserId());
        }
        
        // Verify book exists and is available
        BookResponse book;
        try {
            book = loanRequest.getIsbn() != null 
                ? bookServiceClient.getBookByIsbn(loanRequest.getIsbn())
                : bookServiceClient.getBookById(loanRequest.getBookId());
        } catch (Exception e) {
            throw new BookNotFoundException("Book not found");
        }
        
        if (book.getAvailableCopies() == null || book.getAvailableCopies() <= 0) {
            throw new NoAvailableCopiesException("No available copies for this book");
        }
        
        // Check if user already has this book on loan
        loanRepository.findActiveLoanByUserAndBook(loanRequest.getUserId(), book.getId())
            .ifPresent(loan -> {
                throw new BookAlreadyLoanedException("User already has this book on loan");
            });
        
        // Check max active loans (optional business rule)
        Long activeLoansCount = loanRepository.countActiveLoansByUserId(loanRequest.getUserId());
        if (activeLoansCount >= 5) { // Max 5 active loans per user
            throw new MaxLoansExceededException("User has reached maximum number of active loans");
        }
        
        // Create loan
        Loan loan = new Loan();
        loan.setBookId(book.getId());
        loan.setUserId(loanRequest.getUserId());
        loan.setIsbn(book.getIsbn());
        loan.setLoanDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(maxLoanDays));
        loan.setStatus(Loan.LoanStatus.ACTIVE);
        
        Loan savedLoan = loanRepository.save(loan);
        
        // Decrement available copies
        try {
            bookServiceClient.decrementAvailableCopies(book.getIsbn());
        } catch (Exception e) {
            log.error("Failed to decrement available copies for book: {}", book.getIsbn(), e);
            throw new ServiceException("Failed to update book availability");
        }
        
        log.info("Loan created: User {} borrowed book {}", loanRequest.getUserId(), book.getId());
        
        // Publish loan created event
        LoanResponse loanResponse = LoanResponse.fromEntity(savedLoan);
        loanResponse.setBookTitle(book.getTitle());
        loanResponse.setUserName(user.getFullName());
        kafkaTemplate.send(LOAN_EVENTS_TOPIC, "LOAN_CREATED", loanResponse);
        
        return loanResponse;
    }

    @Transactional
    public LoanResponse returnLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new LoanNotFoundException("Loan not found with id: " + loanId));
        
        if (loan.getStatus() != Loan.LoanStatus.ACTIVE && loan.getStatus() != Loan.LoanStatus.OVERDUE) {
            throw new InvalidLoanStatusException("Loan is already returned or lost");
        }
        
        // Calculate fine if overdue
        if (loan.isOverdue()) {
            long daysOverdue = java.time.temporal.ChronoUnit.DAYS.between(loan.getDueDate(), LocalDate.now());
            loan.setFineAmount(daysOverdue * finePerDay);
        }
        
        loan.markAsReturned();
        Loan savedLoan = loanRepository.save(loan);
        
        // Increment available copies
        try {
            bookServiceClient.incrementAvailableCopies(loan.getIsbn());
        } catch (Exception e) {
            log.error("Failed to increment available copies for book: {}", loan.getIsbn(), e);
        }
        
        log.info("Loan returned: {}", loanId);
        
        // Publish loan returned event
        LoanResponse loanResponse = LoanResponse.fromEntity(savedLoan);
        kafkaTemplate.send(LOAN_EVENTS_TOPIC, "LOAN_RETURNED", loanResponse);
        
        return loanResponse;
    }

    @Transactional
    public LoanResponse renewLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new LoanNotFoundException("Loan not found with id: " + loanId));
        
        if (loan.getStatus() != Loan.LoanStatus.ACTIVE) {
            throw new InvalidLoanStatusException("Only active loans can be renewed");
        }
        
        if (loan.getRenewalCount() >= maxRenewals) {
            throw new MaxRenewalsExceededException("Maximum number of renewals reached");
        }
        
        if (loan.isOverdue()) {
            throw new InvalidLoanStatusException("Overdue loans cannot be renewed");
        }
        
        loan.incrementRenewal();
        loan.setDueDate(loan.getDueDate().plusDays(maxLoanDays));
        loan.setUpdatedAt(java.time.LocalDateTime.now());
        
        Loan savedLoan = loanRepository.save(loan);
        log.info("Loan renewed: {}", loanId);
        
        // Publish loan renewed event
        LoanResponse loanResponse = LoanResponse.fromEntity(savedLoan);
        kafkaTemplate.send(LOAN_EVENTS_TOPIC, "LOAN_RENEWED", loanResponse);
        
        return loanResponse;
    }

    public LoanResponse getLoanById(Long id) {
        Loan loan = loanRepository.findById(id)
                .orElseThrow(() -> new LoanNotFoundException("Loan not found with id: " + id));
        
        LoanResponse response = LoanResponse.fromEntity(loan);
        
        // Enrich with book and user info
        try {
            BookResponse book = bookServiceClient.getBookById(loan.getBookId());
            response.setBookTitle(book.getTitle());
        } catch (Exception e) {
            log.warn("Could not fetch book info for loan {}", id);
        }
        
        try {
            UserResponse user = userServiceClient.getUserById(loan.getUserId());
            response.setUserName(user.getFullName());
        } catch (Exception e) {
            log.warn("Could not fetch user info for loan {}", id);
        }
        
        return response;
    }

    public List<LoanResponse> getLoansByUserId(Long userId) {
        return loanRepository.findByUserId(userId).stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<LoanResponse> getActiveLoansByUserId(Long userId) {
        return loanRepository.findActiveLoansByUserId(userId).stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<LoanResponse> getOverdueLoans() {
        return loanRepository.findOverdueLoans(LocalDate.now()).stream()
                .map(loan -> {
                    loan.markAsOverdue();
                    loanRepository.save(loan);
                    return LoanResponse.fromEntity(loan);
                })
                .collect(Collectors.toList());
    }

    public List<LoanResponse> getAllLoans() {
        return loanRepository.findAll().stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }
}

