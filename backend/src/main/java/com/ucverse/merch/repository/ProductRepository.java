package com.ucverse.merch.repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.QuerySnapshot;

@Repository
public class ProductRepository {

    private final Firestore firestore;

    public ProductRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    private CollectionReference products() {
        return firestore.collection("products");
    }

    public String create(Map<String, Object> data) {

        try {

            DocumentReference reference = products().document();

            saveWithCategory(reference, data, true);

            return reference.getId();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public DocumentSnapshot findById(String id) {

        try {

            return products()
                    .document(id)
                    .get()
                    .get();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public List<QueryDocumentSnapshot> findAll(
            boolean includeInactive) {

        try {

            Query query = products();

            if (!includeInactive) {

                query = query.whereEqualTo(
                        "isActive",
                        true);
            }

            return query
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

    public void update(
            String id,
            Map<String, Object> data) {

        try {

            saveWithCategory(products().document(id), data, false);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    // Read the category in the same transaction as assignment to race safely with deletion.
    private void saveWithCategory(DocumentReference product, Map<String, Object> data, boolean create)
            throws InterruptedException, ExecutionException {
        firestore.runTransaction(transaction -> {
            String category = (String) data.get("category");
            if (category == null && Boolean.TRUE.equals(data.get("isActive"))) {
                category = transaction.get(product).get().getString("category");
                if (category == null) throw new ResponseStatusException(HttpStatus.CONFLICT, "Missing category.");
            }
            if (category != null) {
                var snapshot = transaction.get(firestore.collection("categories").document(category)).get();
                if (!Boolean.TRUE.equals(snapshot.getBoolean("isActive"))) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid or inactive category.");
                }
            }
            if (create) transaction.create(product, data);
            else if (data.get("sizes") instanceof List<?> sizes) {
                var current = transaction.get(product).get();
                if (!current.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
                var updates = new LinkedHashMap<>(data);
                if (!sizes.equals(current.get("sizes"))) {
                    var stock = resizedStock(current, sizes);
                    if (current.get("sizes") instanceof List<?> previous && !sizes.containsAll(previous)) {
                        // Cancellation or expiration can still return an ordered unit.
                        var open = firestore.collection("orders").whereIn("status", List.of("PENDING", "CONFIRMED"));
                        for (var order : transaction.get(open).get().getDocuments()) {
                            if (!(order.get("items") instanceof List<?> items)) continue;
                            for (var line : items) {
                                if (line instanceof Map<?, ?> item && product.getId().equals(item.get("productId"))
                                        && !sizes.contains(item.get("size"))) {
                                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                                            "Keep sizes referenced by pending or confirmed orders.");
                                }
                            }
                        }
                    }
                    updates.put("stockBySize", stock);
                }
                transaction.update(product, updates);
            } else transaction.update(product, data);
            return null;
        }).get();
    }

    static Map<String, Long> resizedStock(DocumentSnapshot product, List<?> sizes) {
        var result = new LinkedHashMap<String, Long>();
        for (Object size : sizes) result.put((String) size, 0L);
        for (var entry : ProductStock.read(product).entrySet()) {
            if (entry.getValue() > 0 && !result.containsKey(entry.getKey())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Remove stock in Inventory before removing a size.");
            }
            if (entry.getValue() > 0) result.put(entry.getKey(), entry.getValue());
        }
        return result;
    }

    public void deletePermanently(String id) {

        if (id == null
                || !id.matches("^[a-zA-Z0-9_-]{1,100}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product ID.");
        }

        try {

            firestore.runTransaction(transaction -> {

                DocumentReference reference = products().document(id);

                DocumentSnapshot product = transaction.get(reference).get();

                if (!product.exists()) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found.");
                }

                if (Boolean.TRUE.equals(
                        product.getBoolean("hasOrders"))) {

                    throw productHasOrders();
                }

                // Protect orders created before hasOrders
                // was introduced.

                QuerySnapshot orders = transaction.get(
                        firestore.collection("orders")).get();

                for (QueryDocumentSnapshot order : orders.getDocuments()) {

                    Object rawItems = order.get("items");

                    if (!(rawItems instanceof List<?> items)) {
                        continue;
                    }

                    for (Object rawItem : items) {

                        if (!(rawItem instanceof Map<?, ?> item)) {
                            continue;
                        }

                        if (id.equals(item.get("productId"))) {

                            throw productHasOrders();
                        }
                    }
                }

                transaction.delete(reference);

                return null;

            }).get();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    private ResponseStatusException productHasOrders() {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This product appears in existing orders "
                        + "and cannot be permanently deleted. "
                        + "Mark it inactive instead.");
    }

    private ResponseStatusException databaseError(
            Exception cause) {

        Throwable current = cause;

        while (current != null) {

            if (current instanceof ResponseStatusException exception) {

                return exception;
            }

            current = current.getCause();
        }

        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Product database is unavailable.",
                cause);
    }
}