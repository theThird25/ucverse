package com.ucverse.merch.dto;

public record NotificationResponse(

        String id,
        String orderId,
        String orderReference,
        String title,
        String message,
        String type,
        boolean read,
        String createdAt

) {
}