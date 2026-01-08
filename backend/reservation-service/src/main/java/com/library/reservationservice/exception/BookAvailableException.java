package com.library.reservationservice.exception;

public class BookAvailableException extends RuntimeException {
    public BookAvailableException(String message) {
        super(message);
    }
}

