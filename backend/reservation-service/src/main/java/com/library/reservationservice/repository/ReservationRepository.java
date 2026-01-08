package com.library.reservationservice.repository;

import com.library.reservationservice.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    
    List<Reservation> findByUserId(Long userId);
    
    List<Reservation> findByBookId(Long bookId);
    
    List<Reservation> findByStatus(Reservation.ReservationStatus status);
    
    @Query("SELECT r FROM Reservation r WHERE r.bookId = :bookId AND r.status = 'PENDING' ORDER BY r.reservationDate ASC")
    List<Reservation> findPendingReservationsByBookIdOrderByDate(@Param("bookId") Long bookId);
    
    @Query("SELECT r FROM Reservation r WHERE r.userId = :userId AND r.status = 'PENDING'")
    List<Reservation> findPendingReservationsByUserId(@Param("userId") Long userId);
    
    @Query("SELECT r FROM Reservation r WHERE r.status = 'PENDING' AND r.expiryDate < :date")
    List<Reservation> findExpiredReservations(@Param("date") LocalDate date);
    
    @Query("SELECT r FROM Reservation r WHERE r.userId = :userId AND r.bookId = :bookId AND r.status = 'PENDING'")
    Optional<Reservation> findPendingReservationByUserAndBook(@Param("userId") Long userId, @Param("bookId") Long bookId);
    
    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.bookId = :bookId AND r.status = 'PENDING' AND r.reservationDate < :date")
    Long countPendingReservationsBeforeDate(@Param("bookId") Long bookId, @Param("date") LocalDate date);
}

