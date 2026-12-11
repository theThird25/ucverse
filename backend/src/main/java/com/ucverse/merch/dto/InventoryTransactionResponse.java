
package com.ucverse.merch.dto;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record InventoryTransactionResponse(

        String id,
        String productId,
        String productName,

        String size,
        String operation,

        long quantity,
        long previousStock,
        long newStock,

        String reason,
        String performedBy,

        String createdAt

) {

    public static InventoryTransactionResponse from(
            DocumentSnapshot document
    ) {

        Timestamp timestamp =
                document.getTimestamp("createdAt");

        return new InventoryTransactionResponse(

                document.getId(),

                document.getString("productId"),

                document.getString("productName"),

                document.getString("size"),

                document.getString("operation"),

                number(document, "quantity"),

                number(document, "previousStock"),

                number(document, "newStock"),

                document.getString("reason"),

                document.getString("performedBy"),

                timestamp == null
                        ? null
                        : timestamp.toDate()
                                .toInstant()
                                .toString()
        );
    }

    private static long number(
            DocumentSnapshot document,
            String field
    ) {

        Long value = document.getLong(field);

        return value == null ? 0L : value;
    }
}
