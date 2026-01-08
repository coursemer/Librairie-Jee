package com.library.loanservice.dto;

import lombok.Data;

@Data
public class BookResponse {
    private Long id;
    private String isbn;
    private String title;
    private Integer availableCopies;
    private Integer totalCopies;
}

