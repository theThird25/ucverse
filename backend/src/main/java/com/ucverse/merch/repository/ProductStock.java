package com.ucverse.merch.repository;

import com.google.cloud.firestore.DocumentSnapshot;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** Validate the complete inventory snapshot before any read-modify-write operation. */
final class ProductStock {
    private ProductStock() {}

    static Map<String, Long> read(DocumentSnapshot product) {
        if (!(product.get("sizes") instanceof List<?> sizes) || sizes.isEmpty()
                || !(product.get("stockBySize") instanceof Map<?, ?> stored)
                || stored.size() != sizes.size()) {
            throw invalid();
        }
        var stock = new LinkedHashMap<String, Long>();
        long total = 0;
        for (var key : sizes) {
            if (!(key instanceof String size) || size.isBlank() || stock.containsKey(size)
                    || !(stored.get(size) instanceof Long count) || count < 0
                    || count > Long.MAX_VALUE - total) {
                throw invalid();
            }
            stock.put(size, count);
            total += count;
        }
        if (!Long.valueOf(total).equals(product.get("stock"))) throw invalid();
        return stock;
    }

    private static ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Product inventory requires reconciliation.");
    }
}
