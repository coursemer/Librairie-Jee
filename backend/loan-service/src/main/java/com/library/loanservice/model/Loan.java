package com.library.loanservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "loans")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Loan {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "book_id", nullable = false)
    private Long bookId;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "isbn", nullable = false)
    private String isbn;
    
    @Column(name = "loan_date", nullable = false)
    private LocalDate loanDate;
    
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;
    
    @Column(name = "return_date")
    private LocalDate returnDate;
    
    @Column(name = "renewal_count", nullable = false)
    private Integer renewalCount = 0;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private LoanStatus status = LoanStatus.ACTIVE;
    
    @Column(name = "fine_amount")
    private Double fineAmount = 0.0;
    
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    public enum LoanStatus {
        ACTIVE, RETURNED, OVERDUE, LOST
    }
    
    public boolean isOverdue() {
        return status == LoanStatus.ACTIVE && LocalDate.now().isAfter(dueDate);
    }
    
    public void markAsReturned() {
        this.status = LoanStatus.RETURNED;
        this.returnDate = LocalDate.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public void markAsOverdue() {
        if (isOverdue()) {
            this.status = LoanStatus.OVERDUE;
            this.updatedAt = LocalDateTime.now();
        }
    }
    
    public void incrementRenewal() {
        this.renewalCount++;
        this.updatedAt = LocalDateTime.now();
    }
}

