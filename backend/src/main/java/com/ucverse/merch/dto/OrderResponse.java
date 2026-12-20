
package com.ucverse.merch.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record OrderResponse(

    String id,

    String reference,

    String customerId,
    String customerType,
    String platform,
    String pickupPoint,

    String customerName,

    String customerEmail,

    String contactNumber,

    List<OrderItemResponse> items,

    long subtotalCentavos,

    BigDecimal subtotal,

    long deliveryFeeCentavos,

    BigDecimal deliveryFee,

    long totalCentavos,

    BigDecimal total,

    String status,

    String paymentStatus,

    String paymentMethod,
    String paymentProcessor,
    boolean paymentReviewRequired,

    String fulfillmentMethod,

    String deliveryAddress,

    String notes,

    String createdAt,

    String updatedAt,

    List<OrderHistoryResponse> history

) {

    public static OrderResponse from(
            DocumentSnapshot document
    ) {

        List<OrderItemResponse> items =
                new ArrayList<>();

        Object rawItems =
                document.get("items");

        if (rawItems instanceof List<?> list) {

            for (Object entry : list) {

                if (!(entry instanceof Map<?, ?> map)) {
                    continue;
                }

                long unitPrice =
                        number(map.get("unitPriceCentavos"));

                int quantity =
                        Math.toIntExact(
                            number(map.get("quantity"))
                        );

                long lineTotal =
                        unitPrice * quantity;

                items.add(
                    new OrderItemResponse(

                        text(map.get("productId")),

                        text(map.get("productName")),

                        text(map.get("image")),

                        text(map.get("size")),

                        quantity,

                        unitPrice,

                        money(unitPrice),

                        lineTotal,

                        money(lineTotal)
                    )
                );
            }
        }

        List<OrderHistoryResponse> history =
                new ArrayList<>();

        Object rawHistory =
                document.get("history");

        if (rawHistory instanceof List<?> list) {

            for (Object entry : list) {

                if (entry instanceof Map<?, ?> map) {

                    history.add(
                        new OrderHistoryResponse(

                            text(map.get("status")),

                            date(map.get("date")),

                            text(map.get("note")),
                            text(map.get("actor"))
                        )
                    );
                }
            }
        }

        long subtotal =
                number(document.get("subtotalCentavos"));

        long deliveryFee =
                number(document.get("deliveryFeeCentavos"));

        long total =
                number(document.get("totalCentavos"));

        return new OrderResponse(

            document.getId(),

            document.getString("reference"),

            document.getString("customerId"),
            document.getString("customerType"),
            document.getString("platform"),
            document.getString("pickupPoint"),

            document.getString("customerName"),

            document.getString("customerEmail"),

            document.getString("contactNumber"),

            items,

            subtotal,

            money(subtotal),

            deliveryFee,

            money(deliveryFee),

            total,

            money(total),

            document.getString("status"),

            document.getString("paymentStatus"),

            document.getString("paymentMethod"),
            document.getString("paymentProcessor"),
            Boolean.TRUE.equals(document.getBoolean("paymentReviewRequired")),

            document.getString("fulfillmentMethod"),

            document.getString("deliveryAddress"),

            document.getString("notes"),

            date(document.get("createdAt")),

            date(document.get("updatedAt")),

            history
        );
    }

    private static long number(Object value) {

        return value instanceof Number number
            ? number.longValue()
            : 0L;
    }

    private static String text(Object value) {

        return value == null
            ? ""
            : value.toString();
    }

    private static String date(Object value) {

        if (value instanceof Timestamp timestamp) {

            return timestamp.toDate()
                    .toInstant()
                    .toString();
        }

        return value == null
            ? null
            : value.toString();
    }

    private static BigDecimal money(long centavos) {

        return BigDecimal.valueOf(centavos, 2);
    }
}
