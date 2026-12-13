
package com.ucverse.merch.repository;

import com.ucverse.merch.service.PaymentExpirationService;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;

import com.ucverse.merch.dto.PaymentResponse;
import com.ucverse.merch.dto.PaymentActionRequest;
import com.ucverse.merch.dto.SimulatePaymentRequest;

import com.ucverse.merch.model.PaymentOutcome;
import com.ucverse.merch.model.PaymentProvider;

import com.ucverse.merch.security.AuthPrincipal;

@Repository
public class PaymentRepository {

    private final Firestore firestore;

    private final long expirationMinutes;

    public PaymentRepository(Firestore firestore,
            @org.springframework.beans.factory.annotation.Value("${app.payment.expiration-minutes:30}") long minutes) {
        this.expirationMinutes = minutes;

        this.firestore = firestore;
    }

    private DocumentReference orderRef(String id) {

        return firestore.collection("orders")
                .document(id);
    }

    private DocumentReference paymentRef(String id) {

        return firestore.collection("payments")
                .document(id);
    }

    private DocumentReference requestRef(

            String uid,

            String requestId

    ) {

        return firestore.collection("paymentRequests")

                .document(uid)

                .collection("requests")

                .document(requestId);
    }

    // Simulate GCash, Maya or card payment.

    public PaymentResponse simulatePayment(

            AuthPrincipal principal,

            String orderId,

            SimulatePaymentRequest request

    ) {

        return processPayment(

            principal,

            orderId,

            request.requestId(),

            request.provider(),

            request.outcome() == PaymentOutcome.SUCCESS,

            true,

            "Simulated online payment."
        );
    }

    // Administrator confirms cash on pickup.

    public PaymentResponse confirmCash(

            AuthPrincipal principal,

            String orderId,

            PaymentActionRequest request

    ) {

        return processPayment(

            principal,

            orderId,

            request.requestId(),

            PaymentProvider.CASH,

            true,

            false,

            text(request.remarks()).isBlank()

                ? "Cash payment confirmed by administrator."

                : request.remarks().trim()
        );
    }

    private PaymentResponse processPayment(

            AuthPrincipal principal,

            String orderId,

            String requestId,

            PaymentProvider provider,

            boolean successful,

            boolean simulated,

            String remarks

    ) {

        DocumentReference orderReference =
                orderRef(orderId);

        DocumentReference paymentReference =
                firestore.collection("payments")
                        .document();

        DocumentReference idempotencyReference =
                requestRef(
                    principal.uid(),
                    requestId
                );

        String fingerprint =

            orderId + "|PAYMENT|"

            + provider.name() + "|"

            + successful;

        try {

            String paymentId = firestore.runTransaction(
                transaction -> {

                    DocumentSnapshot existing =
                            transaction.get(
                                idempotencyReference
                            ).get();

                    if (existing.exists()) {

                        return existingPaymentId(
                            existing,
                            fingerprint
                        );
                    }

                    DocumentSnapshot order =
                            transaction.get(
                                orderReference
                            ).get();

                    requireOrder(order);

                    String customerId =
                            order.getString("customerId");

                    String orderStatus =
                            order.getString("status");

                    String paymentStatus =
                            order.getString("paymentStatus");

                    String paymentMethod =
                            order.getString("paymentMethod");

                    if (simulated) {

                        if (principal.admin()

                            || !principal.uid().equals(
                                customerId
                            )) {

                            throw notFound(
                                "Order not found."
                            );
                        }

                        if (!"ONLINE_PAYMENT".equals(
                                paymentMethod
                            )) {

                            throw conflict(
                                "Order does not use online payment."
                            );
                        }

                        if (provider == PaymentProvider.CASH) {

                            throw conflict(
                                "Invalid online payment provider."
                            );
                        }

                        if (!"PENDING".equals(orderStatus)) {

                            throw conflict(
                                "Only pending orders can be paid online."
                            );
                        }

                    } else {

                        if (!principal.admin()) {

                            throw forbidden(
                                "Administrator access required."
                            );
                        }

                        if (!"CASH_ON_PICKUP".equals(
                                paymentMethod
                            )

                            || !"PICKUP".equals(
                                order.getString(
                                    "fulfillmentMethod"
                                )
                            )) {

                            throw conflict(
                                "Order does not use cash on pickup."
                            );
                        }

                        if (!"READY_FOR_PICKUP".equals(
                                orderStatus
                            )) {

                            throw conflict(
                                "Order must be ready for pickup."
                            );
                        }
                    }

                    if (!"UNPAID".equals(paymentStatus)

                        && !"FAILED".equals(paymentStatus)) {

                        throw conflict(
                            "Order payment has already been processed."
                        );
                    }

                    long amount =
                            number(
                                order.get("totalCentavos")
                            );

                    if (amount <= 0) {

                        throw conflict(
                            "Invalid order amount."
                        );
                    }

                    Timestamp now = Timestamp.now();

                    if (simulated && PaymentExpirationService.expired(
                            order.getTimestamp("createdAt"), now, expirationMinutes)) {
                        throw conflict("Payment window expired. Please place a new order.");
                    }

                    String nextStatus =
                            successful ? "PAID" : "FAILED";

                    String reference =

                        (simulated ? "SIM-PAY-" : "CASH-")

                        + paymentReference.getId();

                    Map<String, Object> payment =
                            new HashMap<>();

                    payment.put(
                        "reference",
                        reference
                    );

                    payment.put("orderId", orderId);

                    payment.put(
                        "customerId",
                        customerId
                    );

                    payment.put(
                        "provider",
                        provider.name()
                    );

                    payment.put(
                        "operation",
                        "PAYMENT"
                    );

                    payment.put(
                        "status",
                        nextStatus
                    );

                    payment.put(
                        "amountCentavos",
                        amount
                    );

                    payment.put(
                        "simulated",
                        simulated
                    );

                    payment.put(
                        "remarks",
                        remarks
                    );

                    payment.put(
                        "performedBy",
                        principal.uid()
                    );

                    payment.put("createdAt", now);

                    Map<String, Object> updates =
                            new HashMap<>();

                    updates.put(
                        "paymentStatus",
                        nextStatus
                    );

                    updates.put(
                        "latestPaymentId",
                        paymentReference.getId()
                    );

                    updates.put(
                        "updatedAt",
                        now
                    );

                    if (successful) {

                        updates.put(
                            "paidAt",
                            now
                        );

                        updates.put(
                            "paidPaymentId",
                            paymentReference.getId()
                        );
                    }

                    // All reads are complete.
                    // Begin atomic writes.

                    transaction.set(
                        paymentReference,
                        payment
                    );

                    transaction.update(
                        orderReference,
                        updates
                    );

                    transaction.set(

                        idempotencyReference,

                        Map.of(

                            "paymentId",
                            paymentReference.getId(),

                            "fingerprint",
                            fingerprint,

                            "createdAt",
                            now
                        )
                    );

                    return paymentReference.getId();

                }
            ).get();

            return getPayment(paymentId);

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Retrieve a single payment.

    public PaymentResponse getPayment(
            String paymentId
    ) {

        try {

            DocumentSnapshot payment =
                    paymentRef(paymentId)
                        .get()
                        .get();

            if (!payment.exists()) {

                throw notFound(
                    "Payment not found."
                );
            }

            return PaymentResponse.from(payment);

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Retrieve payment history for an order.

    public List<PaymentResponse> getOrderPayments(

            AuthPrincipal principal,

            String orderId

    ) {

        try {

            DocumentSnapshot order =
                    orderRef(orderId)
                        .get()
                        .get();

            requireOrder(order);

            if (!principal.admin()

                && !principal.uid().equals(
                    order.getString("customerId")
                )) {

                throw notFound(
                    "Order not found."
                );
            }

            return firestore.collection("payments")

                    .whereEqualTo(
                        "orderId",
                        orderId
                    )

                    .get()
                    .get()
                    .getDocuments()
                    .stream()

                    .map(PaymentResponse::from)

                    .sorted(

                        Comparator.comparing(

                            PaymentResponse::createdAt,

                            Comparator.nullsFirst(
                                Comparator.naturalOrder()
                            )

                        ).reversed()
                    )

                    .toList();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    public List<PaymentResponse> getAllPayments() {

        try {

            return firestore.collection("payments")

                    .get()
                    .get()
                    .getDocuments()
                    .stream()

                    .map(PaymentResponse::from)

                    .sorted(

                        Comparator.comparing(

                            PaymentResponse::createdAt,

                            Comparator.nullsFirst(
                                Comparator.naturalOrder()
                            )

                        ).reversed()
                    )

                    .toList();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    private String existingPaymentId(

            DocumentSnapshot existing,

            String fingerprint

    ) {

        if (!fingerprint.equals(
                existing.getString("fingerprint")
            )) {

            throw conflict(
                "Request ID was already used for a different payment."
            );
        }

        String id =
                existing.getString("paymentId");

        if (id == null || id.isBlank()) {

            throw conflict(
                "Invalid payment request record."
            );
        }

        return id;
    }

    private void requireOrder(
            DocumentSnapshot order
    ) {

        if (!order.exists()) {

            throw notFound(
                "Order not found."
            );
        }
    }

    private String text(Object value) {

        return value == null

            ? ""

            : value.toString();
    }

    private long number(Object value) {

        return value instanceof Number number

            ? number.longValue()

            : 0L;
    }

    private ResponseStatusException conflict(
            String message
    ) {

        return new ResponseStatusException(
            HttpStatus.CONFLICT,
            message
        );
    }

    private ResponseStatusException notFound(
            String message
    ) {

        return new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            message
        );
    }

    private ResponseStatusException forbidden(
            String message
    ) {

        return new ResponseStatusException(
            HttpStatus.FORBIDDEN,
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

            "Unable to process payment.",

            exception
        );
    }
}
