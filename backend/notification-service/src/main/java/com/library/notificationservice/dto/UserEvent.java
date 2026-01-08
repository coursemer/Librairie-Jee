package com.library.notificationservice.dto;

import lombok.Data;

@Data
public class UserEvent {
    private Long id;
    private Long userId;
    private String username;
    private String email;
}

