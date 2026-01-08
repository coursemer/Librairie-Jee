package com.library.loanservice.dto;

import com.library.loanservice.model.Loan;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoanResponse {
    private Long id;
    private Long bookId;
    private Long userId;
    private String isbn;
    private LocalDate loanDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private Integer renewalCount;
    private Loan.LoanStatus status;
    private Double fineAmount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional info from other services
    private String bookTitle;
    private String userName;
    
    public static LoanResponse fromEntity(Loan loan) {
        if (loan == null) {
            return null;
        }
        
        return LoanResponse.builder()
                .id(loan.getId())
                .bookId(loan.getBookId())
                .userId(loan.getUserId())
                .isbn(loan.getIsbn())
                .loanDate(loan.getLoanDate())
                .dueDate(loan.getDueDate())
                .returnDate(loan.getReturnDate())
                .renewalCount(loan.getRenewalCount())
                .status(loan.getStatus())
                .fineAmount(loan.getFineAmount())
                .createdAt(loan.getCreatedAt())
                .updatedAt(loan.getUpdatedAt())
                .build();
    }
}

