package com.library.loanservice.exception;

public class MaxRenewalsExceededException extends RuntimeException {
    public MaxRenewalsExceededException(String message) {
        super(message);
    }
}

