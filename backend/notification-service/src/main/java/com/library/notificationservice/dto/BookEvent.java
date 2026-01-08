package com.library.notificationservice.dto;

import lombok.Data;

@Data
public class BookEvent {
    private Long id;
    private String isbn;
    private String title;
    private Integer totalCopies;
    private Integer availableCopies;
}

