package com.library.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@SpringBootApplication
@EnableDiscoveryClient
@RestController
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    // Fallback endpoints
    @GetMapping("/book-fallback")
    public Mono<String> bookFallback() {
        return Mono.just("Book Service is not available. Please try again later.");
    }

    @GetMapping("/user-fallback")
    public Mono<String> userFallback() {
        return Mono.just("User Service is not available. Please try again later.");
    }

    @GetMapping("/loan-fallback")
    public Mono<String> loanFallback() {
        return Mono.just("Loan Service is not available. Please try again later.");
    }

    @GetMapping("/reservation-fallback")
    public Mono<String> reservationFallback() {
        return Mono.just("Reservation Service is not available. Please try again later.");
    }

    @GetMapping("/notification-fallback")
    public Mono<String> notificationFallback() {
        return Mono.just("Notification Service is not available. Please try again later.");
    }

    @GetMapping("/compte-fallback")
    public Mono<String> compteFallback() {
        return Mono.just("Compte Service is not available. Please try again later.");
    }
}
