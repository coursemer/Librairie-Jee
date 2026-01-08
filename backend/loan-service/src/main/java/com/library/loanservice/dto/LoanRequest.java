package com.library.loanservice.dto;

import lombok.Data;
import jakarta.validation.constraints.NotNull;

@Data
public class LoanRequest {
    
    @NotNull(message = "Book ID is required")
    private Long bookId;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    private String isbn;
}

