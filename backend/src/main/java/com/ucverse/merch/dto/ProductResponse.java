
package com.ucverse.merch.dto;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record ProductResponse(

        String id,
        String name,
        String description,
        String category,

        long priceCentavos,
        BigDecimal price,

        String image,
        List<String> images,
        List<String> sizes,

        long stock,
        Map<String, Long> stockBySize,

        boolean isActive,
        boolean isFeatured,

        String createdAt,
        String updatedAt

) {

    public static ProductResponse from(
            DocumentSnapshot document
    ) {

        Long price =
                document.getLong("priceCentavos");

        Long stock =
                document.getLong("stock");

        long priceCentavos =
                price == null ? 0L : price;

        List<String> sizes =
                stringList(document.get("sizes"));

        return new ProductResponse(

                document.getId(),

                document.getString("name"),

                document.getString("description"),

                document.getString("category"),

                priceCentavos,

                BigDecimal.valueOf(
                        priceCentavos,
                        2
                ),

                document.getString("image"),

                stringList(document.get("images")),

                sizes,

                stock == null ? 0L : stock,

                readStockBySize(
                        document.get("stockBySize"),
                        sizes
                ),

                Boolean.TRUE.equals(
                        document.getBoolean("isActive")
                ),

                Boolean.TRUE.equals(
                        document.getBoolean("isFeatured")
                ),

                timestamp(
                        document.getTimestamp("createdAt")
                ),

                timestamp(
                        document.getTimestamp("updatedAt")
                )
        );
    }

    private static Map<String, Long> readStockBySize(
            Object value,
            List<String> sizes
    ) {

        Map<String, Long> result =
                new LinkedHashMap<>();

        Map<?, ?> stored =
                value instanceof Map<?, ?> map
                        ? map
                        : Map.of();

        for (String size : sizes) {

            Object quantity = stored.get(size);

            result.put(
                    size,
                    quantity instanceof Number number
                            ? number.longValue()
                            : 0L
            );
        }

        return result;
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

    private static String timestamp(
            Timestamp value
    ) {

        return value == null
                ? null
                : value.toDate()
                        .toInstant()
                        .toString();
    }
}
