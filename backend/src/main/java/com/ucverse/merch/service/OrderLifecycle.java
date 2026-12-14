package com.ucverse.merch.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class OrderLifecycle {

    private OrderLifecycle() {
    }

    public static boolean isTerminal(String status) {

        return "COMPLETED".equals(status)
                || "CANCELLED".equals(status);
    }

    public static boolean canCancel(
            String status,
            String paymentStatus) {

        boolean cancellableStatus = "PENDING".equals(status)
                || "CONFIRMED".equals(status);

        boolean unpaid = "UNPAID".equals(paymentStatus)
                || "FAILED".equals(paymentStatus);

        return cancellableStatus && unpaid;
    }

    public static void validateTransition(
            String current,
            String next,
            String fulfillment,
            String paymentStatus,
            String paymentMethod) {

        if (current == null || next == null) {

            throw conflict(
                    "Invalid order status.");
        }

        if (current.equals(next)) {
            throw conflict("Order already has this status.");
        }

        if (isTerminal(current)) {

            throw conflict(
                    "Completed or cancelled orders cannot be reopened.");
        }

        if ("CANCELLED".equals(next)) {

            if (!canCancel(current, paymentStatus)) {

                throw conflict(
                        "Only pending or confirmed unpaid orders can be cancelled.");
            }

            return;
        }

        boolean pickup = "PICKUP".equals(fulfillment);

        boolean delivery = "DELIVERY".equals(fulfillment);

        if (!pickup && !delivery) {

            throw conflict(
                    "Invalid fulfillment method.");
        }

        if (!"ONLINE_PAYMENT".equals(paymentMethod)
                && !(pickup && "CASH_ON_PICKUP".equals(paymentMethod)
                    && ("UNPAID".equals(paymentStatus) || "PAID".equals(paymentStatus)))) {
            throw conflict("Invalid payment method or status for this fulfillment.");
        }

        boolean allowed = switch (current) {

            case "PENDING" ->

                "CONFIRMED".equals(next);

            case "CONFIRMED" ->

                "PREPARING".equals(next);

            case "PREPARING", "PROCESSING" ->

                (pickup
                        && "READY_FOR_PICKUP".equals(next))

                        || (delivery
                                && "SHIPPED".equals(next));

            case "READY_FOR_PICKUP" ->

                pickup
                        && "COMPLETED".equals(next);

            case "SHIPPED", "OUT_FOR_DELIVERY" ->

                delivery
                        && "COMPLETED".equals(next);

            default -> false;
        };

        if (!allowed) {

            throw conflict(
                    "Invalid order transition: "
                            + current
                            + " to "
                            + next);
        }

        if ("ONLINE_PAYMENT".equals(paymentMethod)
                && !"PAID".equals(paymentStatus)) {

            throw conflict(
                    "Complete online payment before processing the order.");
        }

        if ("COMPLETED".equals(next)
                && !"PAID".equals(paymentStatus)) {

            throw conflict(
                    "Payment must be confirmed before completing the order.");
        }
    }

    private static ResponseStatusException conflict(
            String message) {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                message);
    }
}