package com.library.reservationservice.dto;

import lombok.Data;
import jakarta.validation.constraints.NotNull;

@Data
public class ReservationRequest {
    
    @NotNull(message = "Book ID is required")
    private Long bookId;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    private String isbn;
}

