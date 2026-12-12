package com.ucverse.merch.model;

public enum OrderStatus {

    PENDING,

    CONFIRMED,

    PREPARING,

    READY_FOR_PICKUP,

    SHIPPED,

    COMPLETED,

    CANCELLED,

    // Legacy statuses for existing Firestore orders.

    PROCESSING,

    OUT_FOR_DELIVERY

}