
package com.ucverse.merch.repository;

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
import com.google.cloud.firestore.Transaction;

import com.ucverse.merch.dto.PaymentResponse;
import com.ucverse.merch.dto.PaymentActionRequest;
import com.ucverse.merch.dto.SimulatePaymentRequest;

import com.ucverse.merch.model.PaymentOutcome;
import com.ucverse.merch.model.PaymentProvider;

import com.ucverse.merch.security.AuthPrincipal;

@Repository
public class PaymentRepository {

    private final Firestore firestore;

    public PaymentRepository(Firestore firestore) {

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

    // Simulate GCash or Maya payment.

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

    // Refund a simulated payment and cancel the order.

    public PaymentResponse refundPayment(

            AuthPrincipal principal,

            String orderId,

            PaymentActionRequest request

    ) {

        DocumentReference orderReference =
                orderRef(orderId);

        DocumentReference refundReference =
                firestore.collection("payments")
                        .document();

        DocumentReference idempotencyReference =
                requestRef(

                    principal.uid(),

                    request.requestId()
                );

        String fingerprint =
                orderId + "|REFUND";

        try {

            String refundId = firestore.runTransaction(
                transaction -> {

                    if (!principal.admin()) {

                        throw forbidden(
                            "Administrator access required."
                        );
                    }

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

                    if (!"PAID".equals(
                            order.getString("paymentStatus")
                        )) {

                        throw conflict(
                            "Only paid orders can be refunded."
                        );
                    }

                    String status =
                            order.getString("status");

                    if (!"PENDING".equals(status)

                        && !"PROCESSING".equals(status)

                        && !"READY_FOR_PICKUP".equals(status)) {

                        throw conflict(
                            "Order is no longer eligible for refund."
                        );
                    }

                    String paidPaymentId =
                            order.getString(
                                "paidPaymentId"
                            );

                    if (paidPaymentId == null

                        || paidPaymentId.isBlank()) {

                        throw conflict(
                            "Original payment record is missing."
                        );
                    }

                    DocumentSnapshot original =
                            transaction.get(
                                paymentRef(paidPaymentId)
                            ).get();

                    if (!original.exists()

                        || !orderId.equals(
                            original.getString("orderId")
                        )

                        || !"PAID".equals(
                            original.getString("status")
                        )

                        || !Boolean.TRUE.equals(
                            original.getBoolean("simulated")
                        )) {

                        throw conflict(
                            "Only simulated online payments can be refunded here."
                        );
                    }

                    long amount =
                            number(
                                original.get(
                                    "amountCentavos"
                                )
                            );

                    if (amount <= 0

                        || amount != number(
                            order.get("totalCentavos")
                        )) {

                        throw conflict(
                            "Payment amount mismatch."
                        );
                    }

                    Timestamp now = Timestamp.now();

                    // Read and restore inventory.

                    restoreInventory(

                        transaction,

                        order,

                        principal.uid(),

                        now
                    );

                    // No additional Firestore reads below.

                    Map<String, Object> refund =
                            new HashMap<>();

                    refund.put(

                        "reference",

                        "SIM-REFUND-"
                        + refundReference.getId()
                    );

                    refund.put("orderId", orderId);

                    refund.put(

                        "customerId",

                        order.getString("customerId")
                    );

                    refund.put(

                        "provider",

                        original.getString("provider")
                    );

                    refund.put(
                        "operation",
                        "REFUND"
                    );

                    refund.put(
                        "status",
                        "REFUNDED"
                    );

                    refund.put(
                        "amountCentavos",
                        amount
                    );

                    refund.put(
                        "simulated",
                        true
                    );

                    refund.put(
                        "originalPaymentId",
                        paidPaymentId
                    );

                    refund.put(

                        "remarks",

                        request.remarks().trim()
                    );

                    refund.put(

                        "performedBy",

                        principal.uid()
                    );

                    refund.put("createdAt", now);

                    List<Map<String, Object>> history =
                            readMaps(
                                order.get("history")
                            );

                    history.add(

                        Map.of(

                            "status",
                            "CANCELLED",

                            "date",
                            now,

                            "note",
                            "Simulated payment refunded. "
                            + request.remarks().trim()
                        )
                    );

                    Map<String, Object> updates =
                            new HashMap<>();

                    updates.put(
                        "paymentStatus",
                        "REFUNDED"
                    );

                    updates.put(
                        "status",
                        "CANCELLED"
                    );

                    updates.put(

                        "latestPaymentId",

                        refundReference.getId()
                    );

                    updates.put(
                        "refundedAt",
                        now
                    );

                    updates.put(
                        "updatedAt",
                        now
                    );

                    updates.put(
                        "history",
                        history
                    );

                    transaction.set(
                        refundReference,
                        refund
                    );

                    transaction.update(
                        orderReference,
                        updates
                    );

                    transaction.set(

                        idempotencyReference,

                        Map.of(

                            "paymentId",
                            refundReference.getId(),

                            "fingerprint",
                            fingerprint,

                            "createdAt",
                            now
                        )
                    );

                    return refundReference.getId();

                }
            ).get();

            return getPayment(refundId);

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

    // Inventory restoration during refunds.

    private void restoreInventory(

            Transaction transaction,

            DocumentSnapshot order,

            String performedBy,

            Timestamp now

    ) throws Exception {

        List<Map<String, Object>> items =
                readMaps(order.get("items"));

        if (items.isEmpty()) {

            throw conflict(
                "Order items are missing."
            );
        }

        Map<String, Map<String, Long>> stocks =
                new HashMap<>();

        List<Map<String, Object>> movements =
                new ArrayList<>();

        for (Map<String, Object> item : items) {

            String productId =
                    text(item.get("productId"));

            String size =
                    text(item.get("size"));

            long quantity =
                    number(item.get("quantity"));

            if (!productId.matches(
                    "^[a-zA-Z0-9_-]{1,100}$"
                )

                || size.isBlank()

                || quantity <= 0

                || quantity > 99) {

                throw conflict(
                    "Invalid stored order item."
                );
            }

            Map<String, Long> stock =
                    stocks.get(productId);

            if (stock == null) {

                DocumentSnapshot product =
                        transaction.get(

                            firestore.collection(
                                "products"
                            ).document(productId)

                        ).get();

                if (!product.exists()) {

                    throw conflict(
                        "Product inventory is missing."
                    );
                }

                stock = new HashMap<>();

                Object raw =
                        product.get("stockBySize");

                if (!(raw instanceof Map<?, ?> map)) {

                    throw conflict(
                        "Product stock data is missing."
                    );
                }

                for (var entry : map.entrySet()) {

                    if (!(entry.getKey()
                            instanceof String variant)

                        || !(entry.getValue()
                            instanceof Number value)

                        || value.longValue() < 0) {

                        throw conflict(
                            "Invalid product stock data."
                        );
                    }

                    stock.put(

                        variant,

                        value.longValue()
                    );
                }

                long calculatedStock =
                        stock.values()
                            .stream()
                            .mapToLong(Long::longValue)
                            .sum();

                if (calculatedStock != number(
                        product.get("stock")
                    )) {

                    throw conflict(
                        "Inventory requires reconciliation."
                    );
                }

                stocks.put(productId, stock);
            }

            if (!stock.containsKey(size)) {

                throw conflict(
                    "Original product size is missing."
                );
            }

            long previousStock =
                    stock.get(size);

            long newStock =
                    Math.addExact(
                        previousStock,
                        quantity
                    );

            stock.put(size, newStock);

            Map<String, Object> movement =
                    new HashMap<>();

            movement.put(
                "productId",
                productId
            );

            movement.put(

                "productName",

                text(item.get("productName"))
            );

            movement.put("size", size);

            movement.put(
                "operation",
                "RETURN"
            );

            movement.put(
                "quantity",
                quantity
            );

            movement.put(
                "previousStock",
                previousStock
            );

            movement.put(
                "newStock",
                newStock
            );

            movement.put(
                "orderId",
                order.getId()
            );

            movement.put(

                "reason",

                "Refund for order " + order.getId()
            );

            movement.put(
                "performedBy",
                performedBy
            );

            movement.put("createdAt", now);

            movements.add(movement);
        }

        // All inventory reads are complete.

        for (var entry : stocks.entrySet()) {

            long total =
                    entry.getValue()
                        .values()
                        .stream()
                        .mapToLong(Long::longValue)
                        .sum();

            transaction.update(

                firestore.collection("products")
                    .document(entry.getKey()),

                Map.of(

                    "stockBySize",
                    entry.getValue(),

                    "stock",
                    total,

                    "updatedAt",
                    now
                )
            );
        }

        for (Map<String, Object> movement : movements) {

            transaction.set(

                firestore.collection(
                    "inventoryTransactions"
                ).document(),

                movement
            );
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

    private List<Map<String, Object>> readMaps(
            Object raw
    ) {

        List<Map<String, Object>> result =
                new ArrayList<>();

        if (raw instanceof List<?> list) {

            for (Object entry : list) {

                if (entry instanceof Map<?, ?> map) {

                    Map<String, Object> item =
                            new HashMap<>();

                    for (var field : map.entrySet()) {

                        if (field.getKey()
                                instanceof String key) {

                            item.put(
                                key,
                                field.getValue()
                            );
                        }
                    }

                    result.add(item);
                }
            }
        }

        return result;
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
