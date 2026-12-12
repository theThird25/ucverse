package com.ucverse.merch.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.NotificationResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.NotificationService;

@RestController
@RequestMapping("/api/v1/notifications")
@PreAuthorize("hasRole('CUSTOMER')")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(
            NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<NotificationResponse> getNotifications(
            @AuthenticationPrincipal AuthPrincipal principal) {

        return service.getNotifications(
                principal);
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(
            @AuthenticationPrincipal AuthPrincipal principal) {

        return service.getUnreadCount(
                principal);
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<Void> markAsRead(
            @AuthenticationPrincipal AuthPrincipal principal,

            @PathVariable String notificationId) {

        service.markAsRead(
                principal,
                notificationId);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            @AuthenticationPrincipal AuthPrincipal principal) {

        service.markAllAsRead(
                principal);

        return ResponseEntity
                .noContent()
                .build();
    }
}