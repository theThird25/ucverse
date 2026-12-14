
package com.ucverse.merch.repository;

import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;
import com.google.cloud.firestore.Firestore;

import com.ucverse.merch.dto.PickupScheduleRequest;
import com.ucverse.merch.dto.DeliveryDispatchRequest;
import com.ucverse.merch.dto.FulfillmentConfirmationRequest;
import com.ucverse.merch.dto.FulfillmentResponse;

import com.ucverse.merch.security.AuthPrincipal;

@Repository
public class FulfillmentRepository {

    private final Firestore firestore;

    private final SecureRandom random =
        new SecureRandom();

    public FulfillmentRepository(
        Firestore firestore
    ) {

        this.firestore = firestore;
    }

    private DocumentReference orderRef(
        String orderId
    ) {

        return firestore.collection("orders")
            .document(orderId);
    }

    public FulfillmentResponse getFulfillment(

        AuthPrincipal principal,
        String orderId

    ) {

        try {

            DocumentSnapshot order =
                orderRef(orderId).get().get();

            requireOrder(order);

            boolean owner =
                principal.uid().equals(
                    order.getString("customerId")
                );

            if (!principal.admin() && !owner) {

                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Order not found."
                );
            }

            return FulfillmentResponse.from(
                order,
                owner && !principal.admin()
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Schedule campus pickup.

    public FulfillmentResponse schedulePickup(

        AuthPrincipal principal,
        String orderId,
        PickupScheduleRequest request

    ) {

        requireAdmin(principal);

        DocumentReference reference =
            orderRef(orderId);

        String pickupCode = String.format(
            Locale.ROOT,
            "%06d",
            random.nextInt(1000000)
        );

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot order =
                    transaction.get(reference).get();

                requireOrder(order);

                requireMethod(order, "PICKUP");

                requireStatus(order, "PROCESSING");

                String paymentMethod =
                    order.getString("paymentMethod");

                if ("ONLINE_PAYMENT".equals(
                    paymentMethod
                )) {

                    requirePaid(order);

                } else if (
                    !"CASH_ON_PICKUP".equals(
                        paymentMethod
                    )
                ) {

                    throw conflict(
                        "Invalid pickup payment method."
                    );
                }

                Timestamp now = Timestamp.now();

                Map<String, Object> updates =
                    new HashMap<>();

                updates.put(
                    "status",
                    "READY_FOR_PICKUP"
                );

                updates.put(
                    "pickupCampus",
                    request.campus().trim()
                );

                updates.put(
                    "pickupLocation",
                    request.pickupLocation().trim()
                );

                updates.put(
                    "pickupDate",
                    request.pickupDate()
                );

                updates.put(
                    "pickupCode",
                    pickupCode
                );

                updates.put(
                    "pickupFailedAttempts",
                    0L
                );

                updates.put(
                    "fulfillmentInstructions",
                    clean(request.instructions())
                );

                updates.put("preparedAt", now);

                updates.put("updatedAt", now);

                updates.put(
                    "preparedBy",
                    principal.uid()
                );

                updates.put(
                    "history",
                    historyEntry(
                        "READY_FOR_PICKUP",
                        "Order scheduled for campus pickup.",
                        principal.uid(), now
                    )
                );

                transaction.update(
                    reference,
                    updates
                );

                return null;

            }).get();

            return getFulfillment(
                principal,
                orderId
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Dispatch a delivery order.

    public FulfillmentResponse dispatchDelivery(

        AuthPrincipal principal,
        String orderId,
        DeliveryDispatchRequest request

    ) {

        requireAdmin(principal);

        DocumentReference reference =
            orderRef(orderId);

        String trackingReference =
            clean(request.trackingReference());

        if (trackingReference.isBlank()) {

            trackingReference =
                "UC-DEL-" + firestore
                    .collection("orders")
                    .document()
                    .getId();
        }

        final String tracking =
            trackingReference;

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot order =
                    transaction.get(reference).get();

                requireOrder(order);

                requireMethod(order, "DELIVERY");

                requireStatus(order, "PROCESSING");

                requirePaid(order);

                if (!"ONLINE_PAYMENT".equals(
                    order.getString("paymentMethod")
                )) {

                    throw conflict(
                        "Delivery requires online payment."
                    );
                }

                String customerId =
                    order.getString("customerId");

                if (customerId == null ||
                    customerId.isBlank()) {

                    throw conflict(
                        "Order customer is missing."
                    );
                }

                DocumentSnapshot customer =
                    transaction.get(
                        firestore.collection("customers")
                            .document(customerId)
                    ).get();

                if (!customer.exists() ||

                    !"UC_STUDENT".equals(
                        customer.getString("customerType")
                    ) ||

                    !"VERIFIED".equals(
                        customer.getString(
                            "verificationStatus"
                        )
                    )) {

                    throw conflict(
                        "Customer is not eligible for delivery."
                    );
                }

                Timestamp now = Timestamp.now();

                Map<String, Object> updates =
                    new HashMap<>();

                updates.put(
                    "status",
                    "OUT_FOR_DELIVERY"
                );

                updates.put(
                    "courierName",
                    request.courierName().trim()
                );

                updates.put(
                    "trackingReference",
                    tracking
                );

                updates.put(
                    "estimatedDeliveryDate",
                    request.estimatedDeliveryDate()
                );

                updates.put(
                    "fulfillmentInstructions",
                    clean(request.instructions())
                );

                updates.put("dispatchedAt", now);

                updates.put("updatedAt", now);

                updates.put(
                    "dispatchedBy",
                    principal.uid()
                );

                updates.put(
                    "history",
                    historyEntry(
                        "OUT_FOR_DELIVERY",
                        "Order dispatched for delivery.",
                        principal.uid(), now
                    )
                );

                transaction.update(
                    reference,
                    updates
                );

                return null;

            }).get();

            return getFulfillment(
                principal,
                orderId
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Verify pickup code or confirm delivery.
    // Final completion is handled by the existing
    // OrderRepository completion transaction.

    public FulfillmentResponse confirmFulfillment(

        AuthPrincipal principal,
        String orderId,
        FulfillmentConfirmationRequest request

    ) {

        requireAdmin(principal);

        DocumentReference reference =
            orderRef(orderId);

        try {

            String result =
                firestore.runTransaction(transaction -> {

                    DocumentSnapshot order =
                        transaction.get(reference).get();

                    requireOrder(order);

                    requirePaid(order);

                    String method =
                        order.getString(
                            "fulfillmentMethod"
                        );

                    if ("PICKUP".equals(method)) {

                        requireStatus(
                            order,
                            "READY_FOR_PICKUP"
                        );

                        if (Boolean.TRUE.equals(
                            order.getBoolean(
                                "fulfillmentConfirmed"
                            )
                        )) {

                            return "CONFIRMED";
                        }

                        Long storedAttempts =
                            order.getLong(
                                "pickupFailedAttempts"
                            );

                        long attempts =
                            storedAttempts == null
                                ? 0L
                                : storedAttempts;

                        if (attempts >= 5) {

                            return "LOCKED";
                        }

                        String storedCode =
                            order.getString(
                                "pickupCode"
                            );

                        if (storedCode == null ||
                            storedCode.isBlank()) {

                            throw conflict(
                                "Pickup code has not been generated."
                            );
                        }

                        if (!storedCode.equals(
                            request.pickupCode()
                        )) {

                            transaction.update(
                                reference,
                                Map.of(
                                    "pickupFailedAttempts",
                                    attempts + 1,
                                    "updatedAt",
                                    Timestamp.now()
                                )
                            );

                            return "INVALID_CODE";
                        }

                    } else if (
                        "DELIVERY".equals(method)
                    ) {

                        requireStatus(
                            order,
                            "OUT_FOR_DELIVERY"
                        );

                        if (Boolean.TRUE.equals(
                            order.getBoolean(
                                "fulfillmentConfirmed"
                            )
                        )) {

                            return "CONFIRMED";
                        }

                        if (order.getTimestamp(
                            "dispatchedAt"
                        ) == null) {

                            throw conflict(
                                "Delivery dispatch information is missing."
                            );
                        }

                        if (clean(request.remarks())
                            .isBlank()) {

                            throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Delivery confirmation remarks are required."
                            );
                        }

                    } else {

                        throw conflict(
                            "Invalid fulfillment method."
                        );
                    }

                    Timestamp now = Timestamp.now();

                    Map<String, Object> updates =
                        new HashMap<>();

                    updates.put(
                        "fulfillmentConfirmed",
                        true
                    );

                    updates.put(
                        "fulfilledAt",
                        now
                    );

                    updates.put(
                        "fulfilledBy",
                        principal.uid()
                    );

                    updates.put(
                        "fulfillmentRemarks",
                        clean(request.remarks())
                    );

                    updates.put("updatedAt", now);

                    updates.put(
                        "pickupCode",
                        FieldValue.delete()
                    );

                    transaction.update(
                        reference,
                        updates
                    );

                    return "CONFIRMED";

                }).get();

            if ("INVALID_CODE".equals(result)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incorrect pickup code."
                );
            }

            if ("LOCKED".equals(result)) {

                throw conflict(
                    "Pickup code is locked. Generate a new code."
                );
            }

            return getFulfillment(
                principal,
                orderId
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Generate a replacement pickup code.

    public FulfillmentResponse regeneratePickupCode(

        AuthPrincipal principal,
        String orderId

    ) {

        requireAdmin(principal);

        DocumentReference reference =
            orderRef(orderId);

        String code = String.format(
            Locale.ROOT,
            "%06d",
            random.nextInt(1000000)
        );

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot order =
                    transaction.get(reference).get();

                requireOrder(order);

                requireMethod(order, "PICKUP");

                requireStatus(
                    order,
                    "READY_FOR_PICKUP"
                );

                if (Boolean.TRUE.equals(
                    order.getBoolean(
                        "fulfillmentConfirmed"
                    )
                )) {

                    throw conflict(
                        "Pickup has already been confirmed."
                    );
                }

                transaction.update(

                    reference,

                    Map.of(

                        "pickupCode",
                        code,

                        "pickupFailedAttempts",
                        0L,

                        "updatedAt",
                        Timestamp.now()
                    )
                );

                return null;

            }).get();

            return getFulfillment(
                principal,
                orderId
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    private FieldValue historyEntry(

        String status,
        String note,
        String performedBy,
        Timestamp timestamp

    ) {

        return FieldValue.arrayUnion(

            Map.of(

                "status", status,

                "date", timestamp,

                "actor", "Administrator",
                "performedBy", performedBy,
                "note", note
            )
        );
    }

    private void requireOrder(
        DocumentSnapshot order
    ) {

        if (!order.exists()) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Order not found."
            );
        }
    }

    private void requireMethod(

        DocumentSnapshot order,
        String expected

    ) {

        if (!expected.equals(
            order.getString("fulfillmentMethod")
        )) {

            throw conflict(
                "Invalid fulfillment method."
            );
        }
    }

    private void requireStatus(

        DocumentSnapshot order,
        String expected

    ) {

        if (!expected.equals(
            order.getString("status")
        )) {

            throw conflict(
                "Order must have status " + expected + "."
            );
        }
    }

    private void requirePaid(
        DocumentSnapshot order
    ) {

        if (!"PAID".equals(
            order.getString("paymentStatus")
        )) {

            throw conflict(
                "Order payment must be confirmed first."
            );
        }
    }

    private void requireAdmin(
        AuthPrincipal principal
    ) {

        if (principal == null ||
            !principal.admin()) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Administrator access required."
            );
        }
    }

    private String clean(String value) {

        return value == null
            ? ""
            : value.trim();
    }

    private ResponseStatusException conflict(
        String message
    ) {

        return new ResponseStatusException(
            HttpStatus.CONFLICT,
            message
        );
    }

    private ResponseStatusException databaseError(
        Exception exception
    ) {

        Throwable cause = exception;

        while (cause != null) {

            if (cause instanceof
                ResponseStatusException response) {

                return response;
            }

            if (cause.getCause() == cause) {
                break;
            }

            cause = cause.getCause();
        }

        return new ResponseStatusException(
            HttpStatus.SERVICE_UNAVAILABLE,
            "Unable to process fulfillment.",
            exception
        );
    }
}
