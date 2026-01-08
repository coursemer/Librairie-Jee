package com.library.reservationservice.service;

import com.library.reservationservice.dto.BookResponse;
import com.library.reservationservice.dto.ReservationRequest;
import com.library.reservationservice.dto.ReservationResponse;
import com.library.reservationservice.dto.UserResponse;
import com.library.reservationservice.exception.*;
import com.library.reservationservice.feign.BookServiceClient;
import com.library.reservationservice.feign.UserServiceClient;
import com.library.reservationservice.model.Reservation;
import com.library.reservationservice.repository.ReservationRepository;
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
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookServiceClient bookServiceClient;
    private final UserServiceClient userServiceClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    
    @Value("${reservation.max-reservation-days:7}")
    private int maxReservationDays;
    
    private static final String RESERVATION_EVENTS_TOPIC = "reservation-events";

    @Transactional
    public ReservationResponse createReservation(ReservationRequest reservationRequest) {
        // Verify user exists
        UserResponse user;
        try {
            user = userServiceClient.getUserById(reservationRequest.getUserId());
        } catch (Exception e) {
            throw new UserNotFoundException("User not found with id: " + reservationRequest.getUserId());
        }
        
        // Verify book exists
        BookResponse book;
        try {
            book = reservationRequest.getIsbn() != null 
                ? bookServiceClient.getBookByIsbn(reservationRequest.getIsbn())
                : bookServiceClient.getBookById(reservationRequest.getBookId());
        } catch (Exception e) {
            throw new BookNotFoundException("Book not found");
        }
        
        // Check if book is available - if available, user should borrow, not reserve
        if (book.getAvailableCopies() != null && book.getAvailableCopies() > 0) {
            throw new BookAvailableException("Book is available. Please borrow it instead of reserving.");
        }
        
        // Check if user already has a pending reservation for this book
        reservationRepository.findPendingReservationByUserAndBook(reservationRequest.getUserId(), book.getId())
            .ifPresent(reservation -> {
                throw new ReservationAlreadyExistsException("User already has a pending reservation for this book");
            });
        
        // Create reservation
        Reservation reservation = new Reservation();
        reservation.setBookId(book.getId());
        reservation.setUserId(reservationRequest.getUserId());
        reservation.setIsbn(book.getIsbn());
        reservation.setReservationDate(LocalDate.now());
        reservation.setExpiryDate(LocalDate.now().plusDays(maxReservationDays));
        reservation.setStatus(Reservation.ReservationStatus.PENDING);
        
        Reservation savedReservation = reservationRepository.save(reservation);
        
        // Calculate position in queue
        Long position = reservationRepository.countPendingReservationsBeforeDate(
            book.getId(), savedReservation.getReservationDate()) + 1;
        
        log.info("Reservation created: User {} reserved book {} (position: {})", 
            reservationRequest.getUserId(), book.getId(), position);
        
        // Publish reservation created event
        ReservationResponse reservationResponse = ReservationResponse.fromEntity(savedReservation);
        reservationResponse.setBookTitle(book.getTitle());
        reservationResponse.setUserName(user.getFullName());
        reservationResponse.setPositionInQueue(position.intValue());
        kafkaTemplate.send(RESERVATION_EVENTS_TOPIC, "RESERVATION_CREATED", reservationResponse);
        
        return reservationResponse;
    }

    @Transactional
    public ReservationResponse fulfillReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ReservationNotFoundException("Reservation not found with id: " + reservationId));
        
        if (reservation.getStatus() != Reservation.ReservationStatus.PENDING) {
            throw new InvalidReservationStatusException("Only pending reservations can be fulfilled");
        }
        
        reservation.markAsFulfilled();
        Reservation savedReservation = reservationRepository.save(reservation);
        
        log.info("Reservation fulfilled: {}", reservationId);
        
        // Publish reservation fulfilled event
        ReservationResponse reservationResponse = ReservationResponse.fromEntity(savedReservation);
        kafkaTemplate.send(RESERVATION_EVENTS_TOPIC, "RESERVATION_FULFILLED", reservationResponse);
        
        return reservationResponse;
    }

    @Transactional
    public ReservationResponse cancelReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ReservationNotFoundException("Reservation not found with id: " + reservationId));
        
        if (reservation.getStatus() != Reservation.ReservationStatus.PENDING) {
            throw new InvalidReservationStatusException("Only pending reservations can be cancelled");
        }
        
        reservation.markAsCancelled();
        Reservation savedReservation = reservationRepository.save(reservation);
        
        log.info("Reservation cancelled: {}", reservationId);
        
        // Publish reservation cancelled event
        ReservationResponse reservationResponse = ReservationResponse.fromEntity(savedReservation);
        kafkaTemplate.send(RESERVATION_EVENTS_TOPIC, "RESERVATION_CANCELLED", reservationResponse);
        
        return reservationResponse;
    }

    public ReservationResponse getReservationById(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ReservationNotFoundException("Reservation not found with id: " + id));
        
        ReservationResponse response = ReservationResponse.fromEntity(reservation);
        
        // Enrich with book and user info
        try {
            BookResponse book = bookServiceClient.getBookById(reservation.getBookId());
            response.setBookTitle(book.getTitle());
        } catch (Exception e) {
            log.warn("Could not fetch book info for reservation {}", id);
        }
        
        try {
            UserResponse user = userServiceClient.getUserById(reservation.getUserId());
            response.setUserName(user.getFullName());
        } catch (Exception e) {
            log.warn("Could not fetch user info for reservation {}", id);
        }
        
        // Calculate position in queue
        if (reservation.getStatus() == Reservation.ReservationStatus.PENDING) {
            Long position = reservationRepository.countPendingReservationsBeforeDate(
                reservation.getBookId(), reservation.getReservationDate()) + 1;
            response.setPositionInQueue(position.intValue());
        }
        
        return response;
    }

    public List<ReservationResponse> getReservationsByUserId(Long userId) {
        return reservationRepository.findByUserId(userId).stream()
                .map(reservation -> {
                    ReservationResponse response = ReservationResponse.fromEntity(reservation);
                    // Calculate position for pending reservations
                    if (reservation.getStatus() == Reservation.ReservationStatus.PENDING) {
                        Long position = reservationRepository.countPendingReservationsBeforeDate(
                            reservation.getBookId(), reservation.getReservationDate()) + 1;
                        response.setPositionInQueue(position.intValue());
                    }
                    return response;
                })
                .collect(Collectors.toList());
    }

    public List<ReservationResponse> getPendingReservationsByBookId(Long bookId) {
        List<Reservation> reservations = reservationRepository.findPendingReservationsByBookIdOrderByDate(bookId);
        List<ReservationResponse> responses = new java.util.ArrayList<>();
        for (int i = 0; i < reservations.size(); i++) {
            ReservationResponse response = ReservationResponse.fromEntity(reservations.get(i));
            response.setPositionInQueue(i + 1);
            responses.add(response);
        }
        return responses;
    }

    public List<ReservationResponse> getExpiredReservations() {
        return reservationRepository.findExpiredReservations(LocalDate.now()).stream()
                .map(reservation -> {
                    reservation.markAsExpired();
                    reservationRepository.save(reservation);
                    return ReservationResponse.fromEntity(reservation);
                })
                .collect(Collectors.toList());
    }

    public List<ReservationResponse> getAllReservations() {
        return reservationRepository.findAll().stream()
                .map(ReservationResponse::fromEntity)
                .collect(Collectors.toList());
    }
}

