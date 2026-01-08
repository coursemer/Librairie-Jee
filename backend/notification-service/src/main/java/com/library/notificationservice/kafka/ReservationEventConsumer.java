package com.library.notificationservice.kafka;

import com.library.notificationservice.dto.ReservationEvent;
import com.library.notificationservice.model.Notification;
import com.library.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReservationEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "reservation-events", groupId = "notification-group")
    public void consumeReservationEvent(@Header(KafkaHeaders.RECEIVED_KEY) String key, @Payload ReservationEvent reservationEvent) {
        try {
            String eventType = key != null ? key : "RESERVATION_CREATED";
            
            if (reservationEvent == null || reservationEvent.getUserId() == null) {
                log.warn("Received reservation event without userId: {}", reservationEvent);
                return;
            }
            
            String bookTitle = reservationEvent.getBookTitle() != null ? reservationEvent.getBookTitle() : "Livre";
            
            switch (eventType) {
                case "RESERVATION_CREATED":
                    String positionMsg = reservationEvent.getPositionInQueue() != null && reservationEvent.getPositionInQueue() > 0 
                        ? " (Position dans la file: " + reservationEvent.getPositionInQueue() + ")" 
                        : "";
                    notificationService.createNotification(
                        reservationEvent.getUserId(),
                        "Réservation créée",
                        "Vous avez réservé le livre: " + bookTitle + positionMsg,
                        Notification.NotificationType.RESERVATION_CREATED,
                        "RESERVATION",
                        reservationEvent.getId()
                    );
                    break;
                case "RESERVATION_FULFILLED":
                    notificationService.createNotification(
                        reservationEvent.getUserId(),
                        "Réservation disponible",
                        "Le livre \"" + bookTitle + "\" que vous avez réservé est maintenant disponible!",
                        Notification.NotificationType.RESERVATION_FULFILLED,
                        "RESERVATION",
                        reservationEvent.getId()
                    );
                    break;
                case "RESERVATION_EXPIRED":
                    notificationService.createNotification(
                        reservationEvent.getUserId(),
                        "Réservation expirée",
                        "Votre réservation du livre \"" + bookTitle + "\" a expiré.",
                        Notification.NotificationType.RESERVATION_EXPIRED,
                        "RESERVATION",
                        reservationEvent.getId()
                    );
                    break;
            }
        } catch (Exception e) {
            log.error("Error processing reservation event: {}", reservationEvent, e);
        }
    }
}
