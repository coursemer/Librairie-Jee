package com.library.reservationservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reservations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Reservation {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "book_id", nullable = false)
    private Long bookId;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "isbn", nullable = false)
    private String isbn;
    
    @Column(name = "reservation_date", nullable = false)
    private LocalDate reservationDate;
    
    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;
    
    @Column(name = "notification_sent")
    private Boolean notificationSent = false;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ReservationStatus status = ReservationStatus.PENDING;
    
    @Column(name = "fulfilled_date")
    private LocalDate fulfilledDate;
    
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    public enum ReservationStatus {
        PENDING, FULFILLED, EXPIRED, CANCELLED
    }
    
    public boolean isExpired() {
        return status == ReservationStatus.PENDING && LocalDate.now().isAfter(expiryDate);
    }
    
    public void markAsFulfilled() {
        this.status = ReservationStatus.FULFILLED;
        this.fulfilledDate = LocalDate.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public void markAsExpired() {
        if (isExpired()) {
            this.status = ReservationStatus.EXPIRED;
            this.updatedAt = LocalDateTime.now();
        }
    }
    
    public void markAsCancelled() {
        this.status = ReservationStatus.CANCELLED;
        this.updatedAt = LocalDateTime.now();
    }
}

