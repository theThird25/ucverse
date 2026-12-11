
package com.ucverse.merch.repository;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.*;

import com.ucverse.merch.dto.InventoryAdjustmentRequest;
import com.ucverse.merch.dto.InventoryTransactionResponse;
import com.ucverse.merch.model.InventoryOperation;

@Repository
public class InventoryRepository {

    private final Firestore firestore;

    public InventoryRepository(
            Firestore firestore
    ) {
        this.firestore = firestore;
    }

    private CollectionReference products() {

        return firestore.collection("products");
    }

    private CollectionReference transactions() {

        return firestore.collection(
                "inventoryTransactions"
        );
    }

    public List<QueryDocumentSnapshot> findAllProducts() {

        try {

            return products()
                    .get()
                    .get()
                    .getDocuments();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public DocumentSnapshot findProduct(
            String productId
    ) {

        try {

            return products()
                    .document(productId)
                    .get()
                    .get();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public InventoryTransactionResponse adjustStock(
            InventoryAdjustmentRequest request,
            String administratorUid
    ) {

        DocumentReference productReference =
                products().document(request.productId());

        DocumentReference transactionReference =
                transactions().document();

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot product =
                        transaction.get(productReference)
                                .get();

                if (!product.exists()) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found."
                    );
                }

                List<String> sizes =
                        readSizes(product);

                String size = request.size().trim();

                if (!sizes.contains(size)) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid product size."
                    );
                }

                Map<String, Long> stockBySize =
                        readStock(product, sizes);

                long previousStock =
                        stockBySize.getOrDefault(size, 0L);

                long quantity = request.quantity();

                InventoryOperation operation =
                        request.operation();

                long newStock = switch (operation) {

                    case STOCK_IN, RETURN ->
                            previousStock + quantity;

                    case STOCK_OUT, SALE ->
                            previousStock - quantity;

                    case ADJUSTMENT ->
                            quantity;
                };

                if (newStock < 0) {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Insufficient inventory."
                    );
                }

                if (newStock > 1000000L) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Maximum stock exceeded."
                    );
                }

                stockBySize.put(size, newStock);

                long totalStock = stockBySize
                        .values()
                        .stream()
                        .mapToLong(Long::longValue)
                        .sum();

                Map<String, Object> productUpdates =
                        new HashMap<>();

                productUpdates.put(
                        "stockBySize",
                        stockBySize
                );

                productUpdates.put(
                        "stock",
                        totalStock
                );

                if (product.getLong(
                        "lowStockThreshold"
                ) == null) {

                    productUpdates.put(
                            "lowStockThreshold",
                            5L
                    );
                }

                productUpdates.put(
                        "updatedAt",
                        FieldValue.serverTimestamp()
                );

                Map<String, Object> history =
                        new HashMap<>();

                history.put(
                        "productId",
                        request.productId()
                );

                history.put(
                        "productName",
                        product.getString("name")
                );

                history.put("size", size);

                history.put(
                        "operation",
                        operation.name()
                );

                history.put("quantity", quantity);

                history.put(
                        "previousStock",
                        previousStock
                );

                history.put("newStock", newStock);

                history.put(
                        "reason",
                        request.reason().trim()
                );

                history.put(
                        "performedBy",
                        administratorUid
                );

                history.put(
                        "createdAt",
                        FieldValue.serverTimestamp()
                );

                transaction.update(
                        productReference,
                        productUpdates
                );

                transaction.create(
                        transactionReference,
                        history
                );

                return null;

            }).get();

            return InventoryTransactionResponse.from(
                    transactionReference.get().get()
            );

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public List<QueryDocumentSnapshot> findTransactions(
            String productId,
            int limit
    ) {

        try {

            Query query = transactions();

            if (productId != null
                    && !productId.isBlank()) {

                query = query.whereEqualTo(
                        "productId",
                        productId
                );
            }

            return query.orderBy(
                            "createdAt",
                            Query.Direction.DESCENDING
                    )
                    .limit(limit)
                    .get()
                    .get()
                    .getDocuments();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    private List<String> readSizes(
            DocumentSnapshot product
    ) {

        Object value = product.get("sizes");

        if (!(value instanceof List<?> list)) {

            return List.of();
        }

        return list.stream()
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .toList();
    }

    private Map<String, Long> readStock(
            DocumentSnapshot product,
            List<String> sizes
    ) {

        Map<String, Long> result =
                new LinkedHashMap<>();

        Object raw = product.get("stockBySize");

        Map<?, ?> stored =
                raw instanceof Map<?, ?> map
                        ? map
                        : Map.of();

        for (String size : sizes) {

            Object value = stored.get(size);

            long stock =
                    value instanceof Number number
                            ? number.longValue()
                            : 0L;

            if (stock < 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Invalid existing stock."
                );
            }

            result.put(size, stock);
        }

        long calculatedTotal = result.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();

        Long storedTotal = product.getLong("stock");

        if (storedTotal != null
                && storedTotal != calculatedTotal) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Existing inventory requires reconciliation."
            );
        }

        return result;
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

            cause = cause.getCause();
        }

        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Inventory database is unavailable.",
                exception
        );
    }
}
