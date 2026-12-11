
package com.ucverse.merch.dto;

import java.math.BigDecimal;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record PaymentResponse(

    String id,

    String reference,

    String orderId,

    String customerId,

    String provider,

    String operation,

    String status,

    long amountCentavos,

    BigDecimal amount,

    boolean simulated,

    String remarks,

    String performedBy,

    String createdAt

) {

    public static PaymentResponse from(
            DocumentSnapshot document
    ) {

        Long storedAmount =
                document.getLong("amountCentavos");

        long amount =
                storedAmount == null
                    ? 0L
                    : storedAmount;

        Timestamp timestamp =
                document.getTimestamp("createdAt");

        return new PaymentResponse(

            document.getId(),

            document.getString("reference"),

            document.getString("orderId"),

            document.getString("customerId"),

            document.getString("provider"),

            document.getString("operation"),

            document.getString("status"),

            amount,

            BigDecimal.valueOf(amount, 2),

            Boolean.TRUE.equals(
                document.getBoolean("simulated")
            ),

            document.getString("remarks"),

            document.getString("performedBy"),

            timestamp == null
                ? null
                : timestamp.toDate()
                    .toInstant()
                    .toString()
        );
    }
}
