package com.library.compteservice.repository;

import com.library.compteservice.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {
    
    Optional<Account> findByUsername(String username);
    
    Optional<Account> findByEmail(String email);
    
    Optional<Account> findByUserId(Long userId);
    
    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);
    
    boolean existsByUserId(Long userId);
    
    Optional<Account> findByUsernameOrEmail(String username, String email);
}

