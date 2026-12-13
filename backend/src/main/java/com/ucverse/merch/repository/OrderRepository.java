
package com.ucverse.merch.repository;

import com.google.cloud.firestore.FieldValue;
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
import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.OrderResponse;
import com.ucverse.merch.dto.OrderStatusRequest;
import com.ucverse.merch.model.FulfillmentMethod;
import com.ucverse.merch.model.PaymentMethod;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.OrderLifecycle;

@Repository
public class OrderRepository {

    private final Firestore firestore;

    private final String pickupPoint;

    public OrderRepository(Firestore firestore,
            @org.springframework.beans.factory.annotation.Value("${app.pickup-point-name:UC campus pickup point}") String pickupPoint) {
        this.pickupPoint = pickupPoint;
        this.firestore = firestore;
    }

    @FunctionalInterface
    interface ReferenceLookup {
        boolean exists(String reference) throws InterruptedException, ExecutionException;
    }

    static String uniqueReference(long next, String orderId, ReferenceLookup taken)
            throws InterruptedException, ExecutionException {
        if (next <= 0) throw new IllegalStateException("Invalid order counter");
        String suffix = orderId.substring(0, 4).toUpperCase(java.util.Locale.ROOT);
        for (int attempt = 0; attempt < 10; attempt++) {
            String candidate = String.format(java.util.Locale.ROOT, "UC-%06d-%s", next, suffix);
            if (!taken.exists(candidate)) return candidate;
            suffix = java.util.UUID.randomUUID().toString().substring(0, 4).toUpperCase(java.util.Locale.ROOT);
        }
        throw new IllegalStateException("No available order reference");
    }

    private DocumentReference orderRef(String id) {

        return firestore.collection("orders")
                .document(id);
    }

    private DocumentReference productRef(String id) {

        return firestore.collection("products")
                .document(id);
    }

    private DocumentReference customerRef(String id) {

        return firestore.collection("customers")
                .document(id);
    }

    private DocumentReference cartRef(String id) {

        return firestore.collection("carts")
                .document(id);
    }

    private record StockChange(

            String productId,

            String productName,

            String size,

            long quantity,

            long previousStock,

            long newStock

    ) {
    }

    public OrderResponse findCheckout(String uid, String checkoutId) {
        try {
            DocumentSnapshot snapshot = firestore.collection("orderCheckouts").document(uid)
                    .collection("requests").document(checkoutId).get().get();
            if (!snapshot.exists()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Checkout not found.");
            }
            return getCustomerOrder(uid, snapshot.getString("orderId"));
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw databaseError(exception);
        } catch (ExecutionException exception) {
            throw databaseError(exception);
        }
    }

    // Create order atomically.

    public OrderResponse createOrder(

            AuthPrincipal principal,

            CreateOrderRequest request, String clientPlatform

    ) {

        String uid = principal.uid();
        String platform = switch (clientPlatform.toUpperCase(java.util.Locale.ROOT)) {
            case "ANDROID", "IOS", "WEB" -> clientPlatform.toUpperCase(java.util.Locale.ROOT);
            default -> "UNKNOWN";
        };

        DocumentReference customer = customerRef(uid);

        DocumentReference sequence = firestore.collection("counters").document("orders");
        DocumentReference cart = cartRef(uid);

        DocumentReference order = firestore.collection("orders")
                .document();

        DocumentReference checkout = firestore.collection("orderCheckouts")
                .document(uid)
                .collection("requests")
                .document(request.checkoutId());

        try {

            String orderId = firestore.runTransaction(
                    transaction -> {

                        DocumentSnapshot existingCheckout = transaction.get(checkout).get();

                        if (existingCheckout.exists()) {

                            String existingId = existingCheckout.getString("orderId");

                            if (existingId == null) {

                                throw conflict(
                                        "Invalid checkout record.");
                            }

                            return existingId;
                        }

                        DocumentSnapshot customerData = transaction.get(customer).get();

                        long next = Math.incrementExact(number(transaction.get(sequence).get().get("value")));

                        if (!customerData.exists()) {

                            throw new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Customer profile not found.");
                        }

                        validateEligibility(
                                customerData,
                                request);

                        boolean serverCart = request.items() == null || "ANDROID".equals(platform)
                                || "IOS".equals(platform);
                        List<Map<String, Object>> cartItems = serverCart
                                ? readMaps(transaction.get(cart).get().get("items"))
                                : request.items().stream().map(line -> Map.<String, Object>of(
                                        "productId", line.productId(), "size", line.size(),
                                        "quantity", (long) line.quantity())).toList();

                        if (cartItems.isEmpty()) {

                            throw conflict(
                                    "Your shopping cart is empty.");
                        }

                        if (cartItems.size() > 50) {

                            throw conflict(
                                    "Cart item limit exceeded.");
                        }

                        Map<List<String>, CreateOrderRequest.Line> expected = new HashMap<>();
                        if (request.items() != null) {
                            for (var line : request.items()) {
                                if (expected.put(List.of(line.productId(), line.size()), line) != null) {
                                    throw conflict("Duplicate product and size.");
                                }
                            }
                            if (expected.size() != cartItems.size()) throw conflict("Review your updated bag.");
                        }

                        Map<String, DocumentSnapshot> products = new HashMap<>();

                        Map<String, Map<String, Long>> stocks = new HashMap<>();

                        List<Map<String, Object>> orderItems = new ArrayList<>();

                        List<StockChange> changes = new ArrayList<>();

                        long subtotal = 0L;

                        // All Firestore reads occur before writes.

                        for (Map<String, Object> item : cartItems) {

                            String productId = text(item.get("productId"));

                            String size = text(item.get("size"));

                            long quantity = number(item.get("quantity"));

                            if (!productId.matches(
                                    "^[a-zA-Z0-9_-]{1,100}$")

                                    || size.isBlank()

                                    || quantity < 1

                                    || quantity > 99) {

                                throw conflict(
                                        "Invalid cart item.");
                            }

                            DocumentSnapshot product = products.get(productId);

                            if (product == null) {

                                product = transaction.get(
                                        productRef(productId)).get();

                                products.put(
                                        productId,
                                        product);
                            }

                            if (!product.exists()

                                    || !Boolean.TRUE.equals(
                                            product.getBoolean("isActive"))) {

                                throw conflict(
                                        "A product is no longer available.");
                            }

                            Object rawSizes = product.get("sizes");

                            if (!(rawSizes instanceof List<?> sizes)

                                    || !sizes.contains(size)) {

                                throw conflict(
                                        "Selected size is unavailable.");
                            }

                            Map<String, Long> stock = stocks.get(productId);

                            if (stock == null) {

                                stock = readStock(product);

                                stocks.put(productId, stock);
                            }

                            long previousStock = stock.getOrDefault(size, 0L);

                            if (previousStock < quantity) {

                                throw conflict(
                                        text(product.get("name"))
                                                + " (" + size + ")"
                                                + " has insufficient stock.");
                            }

                            long newStock = previousStock - quantity;

                            stock.put(size, newStock);

                            long unitPrice = number(
                                    product.get("priceCentavos"));

                            if (unitPrice <= 0

                                    || unitPrice > 100000000L) {

                                throw conflict(
                                        "Invalid product price.");
                            }

                            if (request.items() != null) {
                                var line = expected.remove(List.of(productId, size));
                                if (line == null || line.quantity() != quantity) {
                                    throw conflict("Your bag changed. Review it before checking out.");
                                }
                                if (line.expectedPriceCentavos() != unitPrice || line.expectedStock() != previousStock) {
                                    throw conflict(text(product.get("name")) + " (" + size + ") changed. Current price PHP "
                                            + java.math.BigDecimal.valueOf(unitPrice, 2) + ", stock " + previousStock
                                            + ". Review your bag and try again.");
                                }
                            }
                            long lineTotal = Math.multiplyExact(
                                    unitPrice,
                                    quantity);

                            subtotal = Math.addExact(
                                    subtotal,
                                    lineTotal);

                            String productName = text(product.get("name"));

                            Map<String, Object> orderItem = new HashMap<>();

                            orderItem.put(
                                    "productId",
                                    productId);

                            orderItem.put(
                                    "productName",
                                    productName);

                            orderItem.put(
                                    "image",
                                    text(product.get("image")));

                            orderItem.put("size", size);

                            orderItem.put(
                                    "quantity",
                                    quantity);

                            orderItem.put(
                                    "unitPriceCentavos",
                                    unitPrice);

                            orderItem.put(
                                    "lineTotalCentavos",
                                    lineTotal);

                            orderItems.add(orderItem);

                            changes.add(
                                    new StockChange(

                                            productId,

                                            productName,

                                            size,

                                            quantity,

                                            previousStock,

                                            newStock));
                        }

                        Timestamp now = Timestamp.now();

                        // School-project default:
                        // No delivery fee until configured.

                        long deliveryFee = 0L;

                        long total = Math.addExact(
                                subtotal,
                                deliveryFee);

                        // The counter serializes new orders. Older records can predate it.
                        String reference = uniqueReference(next, order.getId(), candidate ->
                                !transaction.get(firestore.collection("orders")
                                        .whereEqualTo("reference", candidate).limit(1)).get().isEmpty());
                        transaction.set(sequence, Map.of("value", next));
                        transaction.update(customer, "orderCount", FieldValue.increment(1L));

                        Map<String, Object> data = new HashMap<>();

                        data.put("reference", reference);

                        data.put("customerId", uid);
                        data.put("platform", platform);
                        data.put("customerType", "UC_STUDENT".equals(customerData.getString("customerType"))
                                && "VERIFIED".equals(customerData.getString("verificationStatus"))
                                ? "UC_STUDENT" : "NON_UC");

                        data.put(
                                "customerName",
                                request.fullName().trim());

                        data.put(
                                "customerEmail",
                                principal.email());

                        data.put(
                                "contactNumber",
                                request.contactNumber().trim());

                        data.put("items", orderItems);
                        if (request.fulfillmentMethod() == FulfillmentMethod.PICKUP) {
                            data.put("pickupPoint", pickupPoint);
                        } else if (request.locationCodes() != null) {
                            var codes = request.locationCodes();
                            data.put("locationCodes", Map.of(
                                    "regionCode", text(codes.regionCode()),
                                    "provinceCode", text(codes.provinceCode()),
                                    "cityCode", text(codes.cityCode()),
                                    "barangayCode", text(codes.barangayCode())));
                        }

                        data.put(
                                "subtotalCentavos",
                                subtotal);

                        data.put(
                                "deliveryFeeCentavos",
                                deliveryFee);

                        data.put(
                                "totalCentavos",
                                total);

                        data.put("status", "PENDING");

                        data.put(
                                "paymentStatus",
                                "UNPAID");

                        data.put(
                                "paymentMethod",
                                request.paymentMethod().name());

                        data.put(
                                "fulfillmentMethod",
                                request.fulfillmentMethod().name());

                        data.put(
                                "deliveryAddress",
                                request.fulfillmentMethod() == FulfillmentMethod.DELIVERY
                                        ? text(request.deliveryAddress()).trim()
                                        : "");

                        data.put(
                                "notes",
                                text(request.notes()).trim());

                        data.put("createdAt", now);

                        data.put("updatedAt", now);

                        data.put(
                                "history",
                                List.of(
                                        historyEntry(
                                                "PENDING",
                                                "Order placed.",
                                                now)));

                        // Begin Firestore writes.

                        for (var entry : stocks.entrySet()) {

                            Map<String, Long> stock = entry.getValue();

                            transaction.update(
                                    productRef(entry.getKey()),

                                    Map.of(
                                            "hasOrders", true,
                                            "stockBySize", stock,

                                            "stock", totalStock(stock),

                                            "updatedAt", now));
                        }

                        for (StockChange change : changes) {

                            writeInventoryTransaction(

                                    transaction,

                                    change,

                                    "SALE",

                                    uid,

                                    order.getId(),

                                    now);
                        }

                        transaction.create(order, data);

                        transaction.set(
                                checkout,
                                Map.of(

                                        "orderId", order.getId(),

                                        "createdAt", now));

                        if (serverCart) transaction.set(
                                cart,
                                Map.of(

                                        "customerId", uid,

                                        "items", List.of(),

                                        "updatedAt", now));

                        return order.getId();
                    }).get();

            return getCustomerOrder(uid, orderId);

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Validate customer fulfilment eligibility.

    private void validateEligibility(

            DocumentSnapshot customer,

            CreateOrderRequest request

    ) {

        if (request.fulfillmentMethod() == FulfillmentMethod.DELIVERY) {

            boolean verifiedStudent =

                    "UC_STUDENT".equals(
                            customer.getString("customerType"))

                            && "VERIFIED".equals(
                                    customer.getString("verificationStatus"));

            if (!verifiedStudent) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Delivery requires verified UC student status.");
            }

            if (request.paymentMethod() != PaymentMethod.ONLINE_PAYMENT) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Delivery requires online payment.");
            }

            if (request.deliveryAddress() == null

                    || request.deliveryAddress().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Delivery address is required.");
            }
        }
    }

    // Retrieve customer orders.

    public List<OrderResponse> getCustomerOrders(
            String customerId) {

        try {

            return firestore.collection("orders")

                    .whereEqualTo(
                            "customerId",
                            customerId)

                    .get()
                    .get()
                    .getDocuments()
                    .stream()

                    .map(OrderResponse::from)

                    .sorted(
                            Comparator.comparing(
                                    OrderResponse::createdAt,

                                    Comparator.nullsFirst(
                                            Comparator.naturalOrder()))
                                    .reversed())

                    .toList();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Retrieve all orders for administrators.

    public List<OrderResponse> getAllOrders() {

        try {

            return firestore.collection("orders")

                    .get()
                    .get()
                    .getDocuments()
                    .stream()

                    .map(OrderResponse::from)

                    .sorted(
                            Comparator.comparing(
                                    OrderResponse::createdAt,

                                    Comparator.nullsFirst(
                                            Comparator.naturalOrder()))
                                    .reversed())

                    .toList();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    public OrderResponse getOrder(String orderId) {

        try {

            DocumentSnapshot document = orderRef(orderId).get().get();

            if (!document.exists()) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found.");
            }

            return OrderResponse.from(document);

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    public OrderResponse getCustomerOrder(

            String customerId,

            String orderId

    ) {

        OrderResponse order = getOrder(orderId);

        if (!customerId.equals(
                order.customerId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Order not found.");
        }

        return order;
    }

    // Update order status.

    public OrderResponse updateStatus(
            String orderId,
            OrderStatusRequest request,
            AuthPrincipal principal) {

        DocumentReference reference = orderRef(orderId);

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot order = transaction.get(reference).get();

                if (!order.exists()) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Order not found.");
                }

                String currentStatus = order.getString("status");

                String nextStatus = request.status().name();

                String paymentStatus = order.getString("paymentStatus");

                String fulfillment = order.getString("fulfillmentMethod");

                String paymentMethod = order.getString("paymentMethod");

                if (!principal.admin()) {

                    if (!principal.uid().equals(
                            order.getString("customerId"))) {

                        throw new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found.");
                    }

                    if (!"PENDING".equals(currentStatus) || !"CANCELLED".equals(nextStatus)) {

                        throw conflict(
                                "Customers can only cancel pending orders.");
                    }
                }

                // Prevent duplicate updates and stock restoration.

                if (nextStatus.equals(currentStatus)) {
                    throw conflict("Order already has this status.");
                }

                // Validate the latest state inside the transaction.

                validateTransition(
                        currentStatus,
                        nextStatus,
                        fulfillment,
                        paymentStatus,
                        paymentMethod);

                Timestamp now = Timestamp.now();

                Map<String, Object> updates = new HashMap<>();

                // Restore reserved inventory only when
                // transitioning into CANCELLED.

                if ("CANCELLED".equals(nextStatus)) {

                    restoreInventory(
                            transaction,
                            order,
                            principal.uid(),
                            now);

                    updates.put(
                            "cancelledAt",
                            now);

                    updates.put(
                            "cancelledBy",
                            principal.uid());

                    updates.put(
                            "cancellationReason",
                            text(request.note()).isBlank()
                                    ? "Order cancelled."
                                    : request.note().trim());
                }

                if ("CONFIRMED".equals(nextStatus)) {

                    updates.put(
                            "confirmedAt",
                            now);
                }

                if ("PREPARING".equals(nextStatus)) {

                    updates.put(
                            "preparingAt",
                            now);
                }

                if ("READY_FOR_PICKUP".equals(nextStatus)) {

                    updates.put(
                            "readyForPickupAt",
                            now);
                }

                if ("SHIPPED".equals(nextStatus)) {

                    updates.put(
                            "shippedAt",
                            now);
                }

                if ("COMPLETED".equals(nextStatus)) {

                    updates.put(
                            "completedAt",
                            now);
                }

                List<Map<String, Object>> history = readMaps(order.get("history"));

                history.add(
                        historyEntry(
                                nextStatus,

                                text(request.note()).isBlank()
                                        ? "Order status updated."
                                        : request.note().trim(),

                                now));

                updates.put(
                        "status",
                        nextStatus);

                updates.put(
                        "updatedAt",
                        now);

                updates.put(
                        "history",
                        history);

                if ("COMPLETED".equals(nextStatus)) {
                    transaction.update(customerRef(order.getString("customerId")),
                            "completedTotalCentavos", FieldValue.increment(number(order.get("totalCentavos"))));
                }
                transaction.update(
                        reference,
                        updates);

                return null;

            }).get();

            return getOrder(orderId);

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    private void validateTransition(
            String current,
            String next,
            String fulfillment,
            String paymentStatus,
            String paymentMethod) {

        OrderLifecycle.validateTransition(
                current,
                next,
                fulfillment,
                paymentStatus,
                paymentMethod);
    }

    // Restore inventory when an order is cancelled.

    private void restoreInventory(

            Transaction transaction,

            DocumentSnapshot order,

            String performedBy,

            Timestamp now

    ) throws Exception {

        List<Map<String, Object>> items = readMaps(order.get("items"));

        Map<String, Map<String, Long>> stocks = new HashMap<>();

        List<StockChange> changes = new ArrayList<>();

        for (Map<String, Object> item : items) {

            String productId = text(item.get("productId"));

            String size = text(item.get("size"));

            long quantity = number(item.get("quantity"));

            if (quantity <= 0) {

                throw conflict(
                        "Invalid stored order quantity.");
            }

            Map<String, Long> stock = stocks.get(productId);

            if (stock == null) {

                DocumentSnapshot product = transaction.get(
                        productRef(productId)).get();

                if (!product.exists()) {

                    throw conflict(
                            "Cannot restore deleted product inventory.");
                }

                stock = readStock(product);

                stocks.put(productId, stock);
            }

            long previous = stock.getOrDefault(size, 0L);

            long updated = Math.addExact(previous, quantity);

            stock.put(size, updated);

            changes.add(
                    new StockChange(

                            productId,

                            text(item.get("productName")),

                            size,

                            quantity,

                            previous,

                            updated));
        }

        // All reads are complete before writes.

        for (var entry : stocks.entrySet()) {

            transaction.update(

                    productRef(entry.getKey()),

                    Map.of(

                            "stockBySize", entry.getValue(),

                            "stock", totalStock(entry.getValue()),

                            "updatedAt", now));
        }

        for (StockChange change : changes) {

            writeInventoryTransaction(

                    transaction,

                    change,

                    "RETURN",

                    performedBy,

                    order.getId(),

                    now);
        }
    }

    private void writeInventoryTransaction(

            Transaction transaction,

            StockChange change,

            String operation,

            String performedBy,

            String orderId,

            Timestamp now

    ) {

        DocumentReference reference = firestore.collection(
                "inventoryTransactions").document();

        Map<String, Object> data = new HashMap<>();

        data.put(
                "productId",
                change.productId());

        data.put(
                "productName",
                change.productName());

        data.put("size", change.size());

        data.put("operation", operation);

        data.put(
                "quantity",
                change.quantity());

        data.put(
                "previousStock",
                change.previousStock());

        data.put(
                "newStock",
                change.newStock());

        data.put(
                "reason",
                operation + " for order " + orderId);

        data.put("orderId", orderId);

        data.put("performedBy", performedBy);

        data.put("createdAt", now);

        transaction.set(reference, data);
    }

    private Map<String, Long> readStock(
            DocumentSnapshot product) {

        Map<String, Long> result = new HashMap<>();

        Object raw = product.get("stockBySize");

        if (raw instanceof Map<?, ?> map) {

            for (var entry : map.entrySet()) {

                if (entry.getKey() instanceof String size

                        && entry.getValue() instanceof Number stock) {

                    long quantity = stock.longValue();

                    if (quantity < 0) {

                        throw conflict(
                                "Invalid inventory data.");
                    }

                    result.put(size, quantity);
                }
            }
        }

        if (totalStock(result) != number(product.get("stock"))) {

            throw conflict(
                    "Product inventory requires reconciliation.");
        }

        return result;
    }

    private long totalStock(
            Map<String, Long> stock) {

        return stock.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();
    }

    private Map<String, Object> historyEntry(

            String status,

            String note,

            Timestamp date

    ) {

        return Map.of(

                "status", status,

                "note", note,

                "date", date);
    }

    private List<Map<String, Object>> readMaps(
            Object raw) {

        List<Map<String, Object>> result = new ArrayList<>();

        if (raw instanceof List<?> list) {

            for (Object entry : list) {

                if (entry instanceof Map<?, ?> map) {

                    Map<String, Object> item = new HashMap<>();

                    for (var field : map.entrySet()) {

                        if (field.getKey() instanceof String key) {

                            item.put(
                                    key,
                                    field.getValue());
                        }
                    }

                    result.add(item);
                }
            }
        }

        return result;
    }

    private long number(Object value) {

        return value instanceof Number number

                ? number.longValue()

                : 0L;
    }

    private String text(Object value) {

        return value == null

                ? ""

                : value.toString();
    }

    private ResponseStatusException conflict(
            String message) {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                message);
    }

    private ResponseStatusException databaseError(
            Exception exception) {

        Throwable cause = exception;

        while (cause != null) {

            if (cause instanceof ResponseStatusException response) {

                return response;
            }

            if (cause.getCause() == cause) {
                break;
            }

            cause = cause.getCause();
        }

        return new ResponseStatusException(

                HttpStatus.SERVICE_UNAVAILABLE,

                "Unable to process order.",

                exception);
    }
}
