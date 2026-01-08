package com.library.notificationservice.kafka;

import com.library.notificationservice.dto.LoanEvent;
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
public class LoanEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "loan-events", groupId = "notification-group")
    public void consumeLoanEvent(@Header(KafkaHeaders.RECEIVED_KEY) String key, @Payload LoanEvent loanEvent) {
        try {
            String eventType = key != null ? key : "LOAN_CREATED";
            
            if (loanEvent == null || loanEvent.getUserId() == null) {
                log.warn("Received loan event without userId: {}", loanEvent);
                return;
            }
            
            String bookTitle = loanEvent.getBookTitle() != null ? loanEvent.getBookTitle() : "Livre";
            
            switch (eventType) {
                case "LOAN_CREATED":
                    notificationService.createNotification(
                        loanEvent.getUserId(),
                        "Emprunt créé",
                        "Vous avez emprunté le livre: " + bookTitle,
                        Notification.NotificationType.LOAN_CREATED,
                        "LOAN",
                        loanEvent.getId()
                    );
                    break;
                case "LOAN_RETURNED":
                    notificationService.createNotification(
                        loanEvent.getUserId(),
                        "Livre retourné",
                        "Vous avez retourné le livre: " + bookTitle,
                        Notification.NotificationType.LOAN_RETURNED,
                        "LOAN",
                        loanEvent.getId()
                    );
                    break;
                case "LOAN_OVERDUE":
                    notificationService.createNotification(
                        loanEvent.getUserId(),
                        "Emprunt en retard",
                        "Votre emprunt du livre \"" + bookTitle + "\" est en retard. Veuillez le retourner.",
                        Notification.NotificationType.LOAN_OVERDUE,
                        "LOAN",
                        loanEvent.getId()
                    );
                    break;
                case "LOAN_RENEWED":
                    notificationService.createNotification(
                        loanEvent.getUserId(),
                        "Emprunt renouvelé",
                        "Votre emprunt du livre \"" + bookTitle + "\" a été renouvelé.",
                        Notification.NotificationType.LOAN_RENEWED,
                        "LOAN",
                        loanEvent.getId()
                    );
                    break;
            }
        } catch (Exception e) {
            log.error("Error processing loan event: {}", loanEvent, e);
        }
    }
}
