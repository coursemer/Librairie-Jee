package com.library.userservice.service;

import com.library.userservice.dto.UserRequest;
import com.library.userservice.dto.UserResponse;
import com.library.userservice.exception.EmailAlreadyExistsException;
import com.library.userservice.exception.UserNotFoundException;
import com.library.userservice.model.User;
import com.library.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String USER_EVENTS_TOPIC = "user-events";

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + id));
        return UserResponse.fromEntity(user);
    }

    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found with email: " + email));
        return UserResponse.fromEntity(user);
    }

    @Transactional
    public UserResponse createUser(UserRequest userRequest) {
        if (userRepository.existsByEmail(userRequest.getEmail())) {
            throw new EmailAlreadyExistsException("User with email " + userRequest.getEmail() + " already exists");
        }

        User user = new User();
        user.setFirstName(userRequest.getFirstName());
        user.setLastName(userRequest.getLastName());
        user.setEmail(userRequest.getEmail());
        user.setPhone(userRequest.getPhone());
        user.setAddress(userRequest.getAddress());
        user.setDateOfBirth(userRequest.getDateOfBirth());
        user.setUserType(userRequest.getUserType() != null ? userRequest.getUserType() : User.UserType.MEMBER);
        user.setStatus(userRequest.getStatus() != null ? userRequest.getStatus() : User.UserStatus.ACTIVE);
        
        // Generate unique membership number
        String membershipNumber = "MEM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        while (userRepository.existsByMembershipNumber(membershipNumber)) {
            membershipNumber = "MEM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
        user.setMembershipNumber(membershipNumber);

        User savedUser = userRepository.save(user);
        log.info("User created: {}", savedUser.getEmail());
        
        // Publish user created event
        UserResponse userResponse = UserResponse.fromEntity(savedUser);
        kafkaTemplate.send(USER_EVENTS_TOPIC, "USER_CREATED", userResponse);
        
        return userResponse;
    }

    @Transactional
    public UserResponse updateUser(Long id, UserRequest userRequest) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + id));

        // Check if email is being changed and if the new email already exists
        if (!user.getEmail().equals(userRequest.getEmail()) && 
            userRepository.existsByEmail(userRequest.getEmail())) {
            throw new EmailAlreadyExistsException("User with email " + userRequest.getEmail() + " already exists");
        }

        user.setFirstName(userRequest.getFirstName());
        user.setLastName(userRequest.getLastName());
        user.setEmail(userRequest.getEmail());
        user.setPhone(userRequest.getPhone());
        user.setAddress(userRequest.getAddress());
        user.setDateOfBirth(userRequest.getDateOfBirth());
        if (userRequest.getUserType() != null) {
            user.setUserType(userRequest.getUserType());
        }
        if (userRequest.getStatus() != null) {
            user.setStatus(userRequest.getStatus());
        }
        user.setUpdatedAt(java.time.LocalDateTime.now());

        User updatedUser = userRepository.save(user);
        log.info("User updated: {}", updatedUser.getEmail());
        
        // Publish user updated event
        UserResponse userResponse = UserResponse.fromEntity(updatedUser);
        kafkaTemplate.send(USER_EVENTS_TOPIC, "USER_UPDATED", userResponse);
        
        return userResponse;
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + id));
        
        // Publish user deleted event before deletion
        UserResponse userResponse = UserResponse.fromEntity(user);
        kafkaTemplate.send(USER_EVENTS_TOPIC, "USER_DELETED", userResponse);
        
        userRepository.delete(user);
        log.info("User deleted with id: {}", id);
    }
}

