
package com.ucverse.merch.repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Transaction;

import com.ucverse.merch.dto.CartItemRequest;
import com.ucverse.merch.dto.CartItemResponse;
import com.ucverse.merch.dto.CartQuantityRequest;
import com.ucverse.merch.dto.CartMergeRequest;
import com.ucverse.merch.dto.CartResponse;

@Repository
public class CartRepository {

    private static final int MAX_CART_ITEMS = 50;

    private static final int MAX_QUANTITY = 99;

    private final Firestore firestore;

    public CartRepository(Firestore firestore) {

        this.firestore = firestore;
    }

    private record CartLine(

        String productId,

        String size,

        int quantity

    ) {}

    private DocumentReference cartReference(
            String customerId
    ) {

        return firestore
                .collection("carts")
                .document(customerId);
    }

    private DocumentReference productReference(
            String productId
    ) {

        return firestore
                .collection("products")
                .document(productId);
    }

    // Retrieve the current cart.

    public CartResponse getCart(
            String customerId
    ) {

        try {

            return firestore.runTransaction(transaction -> {

                DocumentSnapshot cart =
                        transaction.get(
                            cartReference(customerId)
                        ).get();

                List<CartLine> items =
                        readItems(cart);

                return buildResponse(
                        transaction,
                        customerId,
                        items,
                        List.of()
                );

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Add a product or increase its quantity.

    public CartResponse addItem(

            String customerId,

            CartItemRequest request

    ) {

        DocumentReference cartRef =
                cartReference(customerId);

        try {

            return firestore.runTransaction(transaction -> {

                DocumentSnapshot cart =
                        transaction.get(cartRef).get();

                List<CartLine> items =
                        readItems(cart);

                int index = findIndex(
                        items,
                        request.productId(),
                        request.size()
                );

                int existingQuantity =
                        index >= 0
                            ? items.get(index).quantity()
                            : 0;

                int newQuantity =
                        existingQuantity
                        + request.quantity();

                DocumentSnapshot product =
                        transaction.get(
                            productReference(
                                request.productId()
                            )
                        ).get();

                validateProduct(
                        product,
                        request.size(),
                        newQuantity
                );

                CartLine line = new CartLine(
                        request.productId(),
                        request.size(),
                        newQuantity
                );

                if (index >= 0) {

                    items.set(index, line);

                } else {

                    if (items.size() >= MAX_CART_ITEMS) {

                        throw conflict(
                            "Cart item limit reached."
                        );
                    }

                    items.add(line);
                }

                CartResponse response =
                        buildResponse(
                            transaction,
                            customerId,
                            items,
                            List.of()
                        );

                saveCart(
                        transaction,
                        cartRef,
                        customerId,
                        items
                );

                return response;

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Replace an existing item's quantity.

    public CartResponse updateQuantity(

            String customerId,

            CartQuantityRequest request

    ) {

        DocumentReference cartRef =
                cartReference(customerId);

        try {

            return firestore.runTransaction(transaction -> {

                DocumentSnapshot cart =
                        transaction.get(cartRef).get();

                List<CartLine> items =
                        readItems(cart);

                int index = findIndex(
                        items,
                        request.productId(),
                        request.size()
                );

                if (index < 0) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Cart item not found."
                    );
                }

                if (request.quantity() == 0) {

                    items.remove(index);

                } else {

                    DocumentSnapshot product =
                            transaction.get(
                                productReference(
                                    request.productId()
                                )
                            ).get();

                    validateProduct(
                            product,
                            request.size(),
                            request.quantity()
                    );

                    items.set(
                            index,
                            new CartLine(
                                request.productId(),
                                request.size(),
                                request.quantity()
                            )
                    );
                }

                CartResponse response =
                        buildResponse(
                            transaction,
                            customerId,
                            items,
                            List.of()
                        );

                saveCart(
                        transaction,
                        cartRef,
                        customerId,
                        items
                );

                return response;

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Remove a specific product and size.

    public CartResponse removeItem(

            String customerId,

            String productId,

            String size

    ) {

        DocumentReference cartRef =
                cartReference(customerId);

        try {

            return firestore.runTransaction(transaction -> {

                DocumentSnapshot cart =
                        transaction.get(cartRef).get();

                List<CartLine> items =
                        readItems(cart);

                items.removeIf(item ->

                    item.productId().equals(productId)

                    && item.size().equals(size)
                );

                CartResponse response =
                        buildResponse(
                            transaction,
                            customerId,
                            items,
                            List.of()
                        );

                saveCart(
                        transaction,
                        cartRef,
                        customerId,
                        items
                );

                return response;

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Merge guest cart items into the customer cart.

    public CartResponse mergeCart(

            String customerId,

            CartMergeRequest request

    ) {

        DocumentReference cartRef =
                cartReference(customerId);

        DocumentReference mergeRef =
                cartRef.collection("merges")
                       .document(request.mergeId());

        try {

            return firestore.runTransaction(transaction -> {

                DocumentSnapshot cart =
                        transaction.get(cartRef).get();

                DocumentSnapshot previousMerge =
                        transaction.get(mergeRef).get();

                List<CartLine> items =
                        readItems(cart);

                if (previousMerge.exists()) {

                    List<String> previousWarnings =
                            readWarnings(previousMerge);

                    return buildResponse(
                            transaction,
                            customerId,
                            items,
                            previousWarnings
                    );
                }

                List<String> warnings =
                        new ArrayList<>();

                for (CartItemRequest incoming
                        : request.items()) {

                    DocumentSnapshot product =
                            transaction.get(
                                productReference(
                                    incoming.productId()
                                )
                            ).get();

                    if (!product.exists()

                        || !Boolean.TRUE.equals(
                            product.getBoolean("isActive")
                        )

                        || !validSize(
                            product,
                            incoming.size()
                        )

                    ) {

                        warnings.add(
                            incoming.productId()
                            + ": product or size unavailable."
                        );

                        continue;
                    }

                    long stock = getStock(
                            product,
                            incoming.size()
                    );

                    int index = findIndex(
                            items,
                            incoming.productId(),
                            incoming.size()
                    );

                    int existing =
                            index >= 0
                                ? items.get(index).quantity()
                                : 0;

                    long requested =
                            (long) existing
                            + incoming.quantity();

                    int allowed = (int) Math.min(
                            requested,
                            Math.min(
                                stock,
                                MAX_QUANTITY
                            )
                    );

                    String productName =
                            product.getString("name");

                    if (allowed <= existing) {

                        warnings.add(
                            productName
                            + " (" + incoming.size() + ")"
                            + ": no additional stock available."
                        );

                        continue;
                    }

                    if (allowed < requested) {

                        warnings.add(
                            productName
                            + " (" + incoming.size() + ")"
                            + ": quantity limited to available stock."
                        );
                    }

                    CartLine line = new CartLine(
                            incoming.productId(),
                            incoming.size(),
                            allowed
                    );

                    if (index >= 0) {

                        items.set(index, line);

                    } else if (
                        items.size() < MAX_CART_ITEMS
                    ) {

                        items.add(line);

                    } else {

                        warnings.add(
                            productName
                            + ": cart item limit reached."
                        );
                    }
                }

                CartResponse response =
                        buildResponse(
                            transaction,
                            customerId,
                            items,
                            warnings
                        );

                saveCart(
                        transaction,
                        cartRef,
                        customerId,
                        items
                );

                transaction.set(
                        mergeRef,
                        Map.of(
                            "createdAt",
                            FieldValue.serverTimestamp(),

                            "warnings",
                            warnings
                        )
                );

                return response;

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Clear the customer cart.

    public CartResponse clearCart(
            String customerId
    ) {

        DocumentReference cartRef =
                cartReference(customerId);

        try {

            return firestore.runTransaction(transaction -> {

                transaction.get(cartRef).get();

                List<CartLine> items =
                        new ArrayList<>();

                saveCart(
                        transaction,
                        cartRef,
                        customerId,
                        items
                );

                return new CartResponse(

                        customerId,

                        List.of(),

                        0,

                        0,

                        BigDecimal.valueOf(0, 2),

                        false,

                        List.of()
                );

            }).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Read stored cart items.

    private List<CartLine> readItems(
            DocumentSnapshot cart
    ) {

        List<CartLine> items =
                new ArrayList<>();

        if (!cart.exists()) {

            return items;
        }

        Object raw = cart.get("items");

        if (!(raw instanceof List<?> list)) {

            return items;
        }

        for (Object entry : list) {

            if (!(entry instanceof Map<?, ?> map)) {

                continue;
            }

            Object productId =
                    map.get("productId");

            Object size =
                    map.get("size");

            Object quantity =
                    map.get("quantity");

            if (productId instanceof String id

                    && size instanceof String variant

                    && quantity instanceof Number number

                    && number.longValue() > 0

                    && number.longValue() <= MAX_QUANTITY

            ) {

                items.add(
                        new CartLine(
                            id,
                            variant,
                            number.intValue()
                        )
                );
            }
        }

        return items;
    }

    private List<String> readWarnings(
            DocumentSnapshot document
    ) {

        List<String> warnings =
                new ArrayList<>();

        Object raw = document.get("warnings");

        if (raw instanceof List<?> list) {

            for (Object value : list) {

                if (value instanceof String warning) {

                    warnings.add(warning);
                }
            }
        }

        return warnings;
    }

    // Persist the cart after all transaction reads.

    private void saveCart(

            Transaction transaction,

            DocumentReference reference,

            String customerId,

            List<CartLine> items

    ) {

        List<Map<String, Object>> storedItems =
                new ArrayList<>();

        for (CartLine item : items) {

            Map<String, Object> data =
                    new HashMap<>();

            data.put(
                    "productId",
                    item.productId()
            );

            data.put(
                    "size",
                    item.size()
            );

            data.put(
                    "quantity",
                    item.quantity()
            );

            storedItems.add(data);
        }

        Map<String, Object> cart =
                new HashMap<>();

        cart.put("customerId", customerId);

        cart.put("items", storedItems);

        cart.put(
                "updatedAt",
                FieldValue.serverTimestamp()
        );

        transaction.set(reference, cart);
    }

    private int findIndex(

            List<CartLine> items,

            String productId,

            String size

    ) {

        for (int i = 0; i < items.size(); i++) {

            CartLine item = items.get(i);

            if (item.productId().equals(productId)

                    && item.size().equals(size)) {

                return i;
            }
        }

        return -1;
    }

    // Validate the current product and stock.

    private void validateProduct(

            DocumentSnapshot product,

            String size,

            int quantity

    ) {

        if (!product.exists()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found."
            );
        }

        if (!Boolean.TRUE.equals(
                product.getBoolean("isActive")
        )) {

            throw conflict(
                    "Product is no longer available."
            );
        }

        if (!validSize(product, size)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product size."
            );
        }

        if (quantity < 1

                || quantity > MAX_QUANTITY) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid cart quantity."
            );
        }

        if (quantity > getStock(product, size)) {

            throw conflict(
                    "Insufficient stock for selected size."
            );
        }

        Long price =
                product.getLong("priceCentavos");

        if (price == null || price <= 0) {

            throw conflict(
                    "Product price is unavailable."
            );
        }
    }

    private boolean validSize(

            DocumentSnapshot product,

            String size

    ) {

        Object raw = product.get("sizes");

        return raw instanceof List<?> sizes

                && sizes.contains(size);
    }

    private long getStock(

            DocumentSnapshot product,

            String size

    ) {

        Object raw =
                product.get("stockBySize");

        if (raw instanceof Map<?, ?> stock) {

            Object quantity = stock.get(size);

            if (quantity instanceof Number number) {

                return Math.max(
                        0L,
                        number.longValue()
                );
            }
        }

        return 0;
    }

    // Build the cart using live product data.

    private CartResponse buildResponse(

            Transaction transaction,

            String customerId,

            List<CartLine> items,

            List<String> warnings

    ) throws Exception {

        List<CartItemResponse> responseItems =
                new ArrayList<>();

        Map<String, DocumentSnapshot> products =
                new HashMap<>();

        long subtotalCentavos = 0;

        int itemCount = 0;

        boolean allAvailable = !items.isEmpty();

        for (CartLine item : items) {

            DocumentSnapshot product =
                    products.get(
                        item.productId()
                    );

            if (product == null) {

                product = transaction.get(
                        productReference(
                            item.productId()
                        )
                ).get();

                products.put(
                        item.productId(),
                        product
                );
            }

            String name = "Unavailable product";

            String image = "";

            long priceCentavos = 0;

            long stock = 0;

            String reason = null;

            if (!product.exists()) {

                reason = "Product no longer exists.";

            } else {

                name = product.getString("name");

                image = product.getString("image");

                Long price =
                        product.getLong(
                            "priceCentavos"
                        );

                priceCentavos =
                        price == null
                            ? 0
                            : Math.max(0, price);

                stock = getStock(
                        product,
                        item.size()
                );

                if (!Boolean.TRUE.equals(
                        product.getBoolean("isActive")
                )) {

                    reason =
                        "Product is no longer available.";

                } else if (!validSize(
                        product,
                        item.size()
                )) {

                    reason =
                        "Selected size is unavailable.";

                } else if (
                        stock < item.quantity()
                ) {

                    reason =
                        "Insufficient stock.";

                } else if (
                        priceCentavos <= 0
                ) {

                    reason =
                        "Product price is unavailable.";
                }
            }

            boolean available = reason == null;

            long lineTotal =
                    priceCentavos
                    * item.quantity();

            itemCount += item.quantity();

            if (available) {

                subtotalCentavos += lineTotal;

            } else {

                allAvailable = false;
            }

            responseItems.add(
                    new CartItemResponse(

                        item.productId(),

                        name == null
                            ? "Unnamed product"
                            : name,

                        image == null
                            ? ""
                            : image,

                        item.size(),

                        item.quantity(),

                        stock,

                        priceCentavos,

                        BigDecimal.valueOf(
                            priceCentavos,
                            2
                        ),

                        lineTotal,

                        BigDecimal.valueOf(
                            lineTotal,
                            2
                        ),

                        available,

                        reason
                    )
            );
        }

        return new CartResponse(

                customerId,

                responseItems,

                itemCount,

                subtotalCentavos,

                BigDecimal.valueOf(
                    subtotalCentavos,
                    2
                ),

                allAvailable,

                warnings
        );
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
                "Unable to process shopping cart.",
                exception
        );
    }
}
