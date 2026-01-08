package com.library.notificationservice.dto;

import lombok.Data;

@Data
public class ReservationEvent {
    private Long id;
    private Long bookId;
    private Long userId;
    private String isbn;
    private String bookTitle;
    private String userName;
    private Integer positionInQueue;
}

