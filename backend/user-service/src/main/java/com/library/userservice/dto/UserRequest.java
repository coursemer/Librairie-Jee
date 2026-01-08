package com.library.userservice.dto;

import com.library.userservice.model.User;
import lombok.Data;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Data
public class UserRequest {
    
    @NotBlank(message = "First name is required")
    private String firstName;
    
    @NotBlank(message = "Last name is required")
    private String lastName;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    private String phone;
    
    private String address;
    
    private LocalDate dateOfBirth;
    
    @NotNull(message = "User type is required")
    private User.UserType userType;
    
    private User.UserStatus status;
}

