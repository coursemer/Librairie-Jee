package com.library.reservationservice.controller;

import com.library.reservationservice.dto.ReservationRequest;
import com.library.reservationservice.dto.ReservationResponse;
import com.library.reservationservice.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<ReservationResponse> createReservation(@Valid @RequestBody ReservationRequest reservationRequest) {
        return new ResponseEntity<>(
                reservationService.createReservation(reservationRequest),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReservationResponse> getReservationById(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.getReservationById(id));
    }

    @PutMapping("/{id}/fulfill")
    public ResponseEntity<ReservationResponse> fulfillReservation(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.fulfillReservation(id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ReservationResponse> cancelReservation(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.cancelReservation(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReservationResponse>> getReservationsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(reservationService.getReservationsByUserId(userId));
    }

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<ReservationResponse>> getPendingReservationsByBookId(@PathVariable Long bookId) {
        return ResponseEntity.ok(reservationService.getPendingReservationsByBookId(bookId));
    }

    @GetMapping("/expired")
    public ResponseEntity<List<ReservationResponse>> getExpiredReservations() {
        return ResponseEntity.ok(reservationService.getExpiredReservations());
    }

    @GetMapping
    public ResponseEntity<List<ReservationResponse>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }
}

