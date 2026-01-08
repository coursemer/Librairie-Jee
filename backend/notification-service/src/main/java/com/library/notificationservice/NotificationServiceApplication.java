package com.library.notificationservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.kafka.annotation.EnableKafka;

@SpringBootApplication
@EnableDiscoveryClient
@EnableKafka
public class NotificationServiceApplication {
    
    static {
        // Allow Kafka to fail gracefully if not available
        System.setProperty("spring.kafka.bootstrap-servers", 
            System.getProperty("spring.kafka.bootstrap-servers", "localhost:9092"));
    }
    public static void main(String[] args) {
        SpringApplication.run(NotificationServiceApplication.class, args);
    }
}

