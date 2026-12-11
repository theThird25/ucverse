
package com.ucverse.merch.dto;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.google.cloud.firestore.DocumentSnapshot;

public record InventoryResponse(

        String productId,
        String productName,
        String category,
        String image,

        List<String> sizes,

        Map<String, Long> stockBySize,

        long stock,
        long lowStockThreshold,

        String stockStatus,
        boolean isActive

) {

    public static InventoryResponse from(
            DocumentSnapshot document
    ) {

        List<String> sizes = stringList(
                document.get("sizes")
        );

        Map<String, Long> stockBySize =
                new LinkedHashMap<>();

        Object rawStock =
                document.get("stockBySize");

        Map<?, ?> storedStock =
                rawStock instanceof Map<?, ?> map
                        ? map
                        : Map.of();

        for (String size : sizes) {

            Object value = storedStock.get(size);

            long quantity =
                    value instanceof Number number
                            ? number.longValue()
                            : 0L;

            stockBySize.put(size, quantity);
        }

        Long storedTotal =
                document.getLong("stock");

        long stock = storedTotal == null
                ? 0L
                : storedTotal;

        Long storedThreshold =
                document.getLong("lowStockThreshold");

        long threshold = storedThreshold == null
                ? 5L
                : storedThreshold;

        String status;

        if (stock == 0) {

            status = "OUT_OF_STOCK";

        } else if (stock <= threshold) {

            status = "LOW_STOCK";

        } else {

            status = "IN_STOCK";
        }

        return new InventoryResponse(

                document.getId(),

                document.getString("name"),

                document.getString("category"),

                document.getString("image"),

                sizes,

                stockBySize,

                stock,

                threshold,

                status,

                Boolean.TRUE.equals(
                        document.getBoolean("isActive")
                )
        );
    }

    private static List<String> stringList(
            Object value
    ) {

        if (!(value instanceof List<?> list)) {
            return List.of();
        }

        return list.stream()
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .toList();
    }
}
