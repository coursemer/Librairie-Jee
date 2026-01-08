package com.library.compteservice.service;

import com.library.compteservice.dto.*;
import com.library.compteservice.exception.*;
import com.library.compteservice.feign.UserServiceClient;
import com.library.compteservice.model.Account;
import com.library.compteservice.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserServiceClient userServiceClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String ACCOUNT_EVENTS_TOPIC = "account-events";

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Verify user exists
        try {
            userServiceClient.getUserById(request.getUserId());
        } catch (Exception e) {
            throw new UserNotFoundException("User not found with id: " + request.getUserId());
        }
        
        // Check if account already exists for this user
        if (accountRepository.existsByUserId(request.getUserId())) {
            throw new AccountAlreadyExistsException("Account already exists for user id: " + request.getUserId());
        }
        
        // Check if username or email already exists
        if (accountRepository.existsByUsername(request.getUsername())) {
            throw new UsernameAlreadyExistsException("Username already exists: " + request.getUsername());
        }
        
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new EmailAlreadyExistsException("Email already exists: " + request.getEmail());
        }
        
        // Create account
        Account account = new Account();
        account.setUserId(request.getUserId());
        account.setUsername(request.getUsername());
        account.setEmail(request.getEmail());
        account.setPassword(passwordEncoder.encode(request.getPassword()));
        account.setRole(request.getRole() != null ? Account.Role.valueOf(request.getRole().toUpperCase()) : Account.Role.MEMBER);
        account.setStatus(Account.AccountStatus.ACTIVE);
        
        Account savedAccount = accountRepository.save(account);
        log.info("Account created for user: {}", request.getUserId());
        
        // Generate JWT token
        String token = jwtService.generateToken(savedAccount.getUsername(), savedAccount.getRole().name(), savedAccount.getUserId());
        
        // Publish account created event
        AccountResponse accountResponse = AccountResponse.fromEntity(savedAccount);
        kafkaTemplate.send(ACCOUNT_EVENTS_TOPIC, "ACCOUNT_CREATED", accountResponse);
        
        return AuthResponse.builder()
                .token(token)
                .accountId(savedAccount.getId())
                .userId(savedAccount.getUserId())
                .username(savedAccount.getUsername())
                .email(savedAccount.getEmail())
                .role(savedAccount.getRole().name())
                .expiresAt(LocalDateTime.now().plusHours(24))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Account account = accountRepository.findByUsernameOrEmail(request.getUsernameOrEmail(), request.getUsernameOrEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid username/email or password"));
        
        // Check if account is locked
        if (account.isLocked()) {
            throw new AccountLockedException("Account is locked. Please try again later.");
        }
        
        // Check if account is active
        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new AccountInactiveException("Account is not active");
        }
        
        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), account.getPassword())) {
            account.incrementFailedAttempts();
            accountRepository.save(account);
            throw new InvalidCredentialsException("Invalid username/email or password");
        }
        
        // Reset failed attempts on successful login
        account.resetFailedAttempts();
        account.setLastLogin(LocalDateTime.now());
        accountRepository.save(account);
        
        log.info("User logged in: {}", account.getUsername());
        
        // Generate JWT token
        String token = jwtService.generateToken(account.getUsername(), account.getRole().name(), account.getUserId());
        
        // Publish login event
        kafkaTemplate.send(ACCOUNT_EVENTS_TOPIC, "ACCOUNT_LOGIN", AccountResponse.fromEntity(account));
        
        return AuthResponse.builder()
                .token(token)
                .accountId(account.getId())
                .userId(account.getUserId())
                .username(account.getUsername())
                .email(account.getEmail())
                .role(account.getRole().name())
                .expiresAt(LocalDateTime.now().plusHours(24))
                .build();
    }

    public AccountResponse getAccountById(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException("Account not found with id: " + id));
        return AccountResponse.fromEntity(account);
    }

    public AccountResponse getAccountByUserId(Long userId) {
        Account account = accountRepository.findByUserId(userId)
                .orElseThrow(() -> new AccountNotFoundException("Account not found for user id: " + userId));
        return AccountResponse.fromEntity(account);
    }

    public List<AccountResponse> getAllAccounts() {
        return accountRepository.findAll().stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountResponse updateAccountStatus(Long id, Account.AccountStatus status) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException("Account not found with id: " + id));
        
        account.setStatus(status);
        Account savedAccount = accountRepository.save(account);
        
        log.info("Account status updated: {} -> {}", id, status);
        kafkaTemplate.send(ACCOUNT_EVENTS_TOPIC, "ACCOUNT_STATUS_UPDATED", AccountResponse.fromEntity(savedAccount));
        
        return AccountResponse.fromEntity(savedAccount);
    }
}

