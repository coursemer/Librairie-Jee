package com.library.reservationservice.dto;

import com.library.reservationservice.model.Reservation;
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
public class ReservationResponse {
    private Long id;
    private Long bookId;
    private Long userId;
    private String isbn;
    private LocalDate reservationDate;
    private LocalDate expiryDate;
    private Boolean notificationSent;
    private Reservation.ReservationStatus status;
    private LocalDate fulfilledDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional info from other services
    private String bookTitle;
    private String userName;
    private Integer positionInQueue;
    
    public static ReservationResponse fromEntity(Reservation reservation) {
        if (reservation == null) {
            return null;
        }
        
        return ReservationResponse.builder()
                .id(reservation.getId())
                .bookId(reservation.getBookId())
                .userId(reservation.getUserId())
                .isbn(reservation.getIsbn())
                .reservationDate(reservation.getReservationDate())
                .expiryDate(reservation.getExpiryDate())
                .notificationSent(reservation.getNotificationSent())
                .status(reservation.getStatus())
                .fulfilledDate(reservation.getFulfilledDate())
                .createdAt(reservation.getCreatedAt())
                .updatedAt(reservation.getUpdatedAt())
                .build();
    }
}

