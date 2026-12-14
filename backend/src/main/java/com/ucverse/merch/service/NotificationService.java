package com.ucverse.merch.service;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QuerySnapshot;
import com.google.cloud.firestore.WriteBatch;
import com.ucverse.merch.dto.NotificationResponse;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class NotificationService {

    private final Firestore firestore;

    public NotificationService(Firestore firestore) {
        this.firestore = firestore;
    }

    private CollectionReference notifications(
            String uid) {
        return firestore
                .collection("customers")
                .document(uid)
                .collection("notifications");
    }

    public List<NotificationResponse> getNotifications(
            AuthPrincipal principal) {

        requireCustomer(principal);

        try {

            var collection = notifications(principal.uid()).orderBy("createdAt", Query.Direction.DESCENDING);
            QuerySnapshot snapshot = collection.get().get();
            var known = new java.util.HashSet<String>();
            for (var document : snapshot.getDocuments()) known.add(document.getId());
            int before = known.size();
            synchronizeNotifications(principal.uid(), known);
            if (known.size() != before) snapshot = collection.get().get();

            List<NotificationResponse> result = new ArrayList<>();

            for (DocumentSnapshot document : snapshot.getDocuments()) {

                result.add(toResponse(document));
            }

            return result;

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError();

        } catch (ExecutionException exception) {

            throw databaseError();
        }
    }

    public Map<String, Long> getUnreadCount(
            AuthPrincipal principal) {

        long count = getNotifications(principal)
                .stream()
                .filter(notification -> !notification.read())
                .count();

        return Map.of("count", count);
    }

    public void markAsRead(
            AuthPrincipal principal,
            String notificationId) {

        requireCustomer(principal);

        if (notificationId == null ||
                !notificationId.matches(
                        "^[a-zA-Z0-9_-]{1,100}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid notification ID.");
        }

        try {

            DocumentReference reference = notifications(principal.uid())
                    .document(notificationId);

            firestore.runTransaction(transaction -> {

                DocumentSnapshot document = transaction.get(reference).get();

                if (!document.exists()) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Notification not found.");
                }

                transaction.update(
                        reference,
                        "read",
                        true);

                return null;

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError();

        } catch (ExecutionException exception) {

            if (exception.getCause() instanceof ResponseStatusException error) {
                throw error;
            }

            throw databaseError();
        }
    }

    public void markAllAsRead(
            AuthPrincipal principal) {

        requireCustomer(principal);

        try {

            QuerySnapshot snapshot = notifications(principal.uid())
                    .whereEqualTo("read", false)
                    .get()
                    .get();

            WriteBatch batch = firestore.batch();

            int count = 0;

            for (DocumentSnapshot document : snapshot.getDocuments()) {

                batch.update(
                        document.getReference(),
                        "read",
                        true);

                count++;

                if (count == 400) {

                    batch.commit().get();

                    batch = firestore.batch();

                    count = 0;
                }
            }

            if (count > 0) {

                batch.commit().get();
            }

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError();

        } catch (ExecutionException exception) {

            throw databaseError();
        }
    }

    private void synchronizeNotifications(
            String uid, java.util.Set<String> known) throws InterruptedException,
            ExecutionException {

        QuerySnapshot orders = firestore
                .collection("orders")
                .whereEqualTo("customerId", uid)
                .get()
                .get();

        for (DocumentSnapshot order : orders.getDocuments()) {

            String orderId = order.getId();

            String reference = text(order.get("reference"));

            createNotification(known, uid,
                    orderId + "-placed",
                    orderId,
                    reference,
                    "Order placed",
                    "Your order " + reference
                            + " has been received.",
                    "ORDER_PLACED",
                    order.get("createdAt"));

            Object history = order.get("history");

            if (history instanceof List<?> entries) {

                int index = 0;

                for (Object entry : entries) {

                    if (entry instanceof Map<?, ?> event) {

                        String status = text(event.get("status"));

                        if (!status.isBlank() &&
                                !"PENDING".equals(status)) {

                            createNotification(known, uid,
                                    orderId + "-status-" + index,
                                    orderId,
                                    reference,
                                    statusTitle(status),
                                    statusMessage(
                                            status,
                                            reference),
                                    "ORDER_STATUS",
                                    event.get("date"));
                        }
                    }

                    index++;
                }
            }

            String paymentStatus = text(order.get("paymentStatus"));

            String paymentId = text(order.get("latestPaymentId"));

            if ("PAID".equals(paymentStatus) ||
                    "FAILED".equals(paymentStatus)) {

                boolean paid = "PAID".equals(paymentStatus);

                createNotification(known, uid,
                        orderId + "-payment-"
                                + paymentStatus + "-" + paymentId,
                        orderId,
                        reference,
                        paid
                                ? "Payment successful"
                                : "Payment unsuccessful",
                        paid
                                ? "Payment for order "
                                        + reference
                                        + " has been confirmed."
                                : "Payment for order "
                                        + reference
                                        + " was unsuccessful. You may retry while the order remains payable.",
                        paid
                                ? "PAYMENT_SUCCESS"
                                : "PAYMENT_FAILED",
                        paid && order.get("paidAt") != null
                                ? order.get("paidAt")
                                : order.get("updatedAt"));
            }
        }
    }

    private void createNotification(
            java.util.Set<String> known, String uid,
            String eventId,
            String orderId,
            String reference,
            String title,
            String message,
            String type,
            Object createdAt) throws InterruptedException,
            ExecutionException {

        String notificationId = UUID.nameUUIDFromBytes(
                eventId.getBytes(
                        StandardCharsets.UTF_8))
                .toString();

        // Keep the transaction for newly discovered events racing with other clients.
        if (!known.add(notificationId)) return;
        DocumentReference document = notifications(uid)
                .document(notificationId);

        firestore.runTransaction(transaction -> {

            DocumentSnapshot existing = transaction.get(document).get();

            if (existing.exists()) {
                return null;
            }

            Map<String, Object> data = new HashMap<>();

            data.put("orderId", orderId);
            data.put("orderReference", reference);
            data.put("title", title);
            data.put("message", message);
            data.put("type", type);
            data.put("read", false);
            data.put(
                    "createdAt",
                    normalizeTimestamp(createdAt));

            transaction.set(document, data);

            return null;

        }).get();
    }

    private Timestamp normalizeTimestamp(
            Object value) {

        if (value instanceof Timestamp timestamp) {

            return timestamp;
        }

        if (value instanceof String string) {

            try {

                java.time.Instant instant = java.time.Instant.parse(string);

                return Timestamp.ofTimeSecondsAndNanos(
                        instant.getEpochSecond(),
                        instant.getNano());

            } catch (Exception ignored) {
            }
        }

        return Timestamp.now();
    }

    private NotificationResponse toResponse(
            DocumentSnapshot document) {

        Timestamp createdAt = document.getTimestamp("createdAt");

        return new NotificationResponse(
                document.getId(),
                text(document.get("orderId")),
                text(document.get("orderReference")),
                text(document.get("title")),
                text(document.get("message")),
                text(document.get("type")),
                Boolean.TRUE.equals(
                        document.getBoolean("read")),
                createdAt == null
                        ? ""
                        : createdAt.toString());
    }

    private String statusTitle(String status) {

        return switch (status) {

            case "CONFIRMED" ->
                "Order confirmed";

            case "PREPARING", "PROCESSING" ->
                "Preparing your merchandise";

            case "READY_FOR_PICKUP" ->
                "Ready for pickup";

            case "SHIPPED", "OUT_FOR_DELIVERY" ->
                "Order shipped";

            case "COMPLETED" ->
                "Order completed";

            case "CANCELLED" ->
                "Order cancelled";

            default ->
                "Order updated";
        };
    }

    private String statusMessage(
            String status,
            String reference) {

        return switch (status) {

            case "CONFIRMED" ->

                "Your order " + reference
                        + " has been confirmed.";

            case "PREPARING", "PROCESSING" ->

                "Your merchandise for order "
                        + reference
                        + " is being prepared.";

            case "READY_FOR_PICKUP" ->

                "Your order " + reference
                        + " is ready for campus collection.";

            case "SHIPPED", "OUT_FOR_DELIVERY" ->

                "Your order " + reference
                        + " is on its way.";

            case "COMPLETED" ->

                "Your order " + reference
                        + " has been completed. Thank you for shopping at UCverse!";

            case "CANCELLED" ->

                "Your order " + reference
                        + " has been cancelled.";

            default ->

                "Your order " + reference
                        + " has been updated.";
        };
    }

    private String text(Object value) {

        return value == null
                ? ""
                : value.toString();
    }

    private void requireCustomer(
            AuthPrincipal principal) {

        if (principal == null ||
                principal.admin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Customer access is required.");
        }
    }

    private ResponseStatusException databaseError() {

        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Notification database unavailable.");
    }
}