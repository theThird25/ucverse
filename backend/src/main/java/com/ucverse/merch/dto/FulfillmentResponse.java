
package com.ucverse.merch.dto;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record FulfillmentResponse(

    String orderId,
    String fulfillmentMethod,
    String orderStatus,
    String paymentStatus,
    String campus,
    String pickupLocation,
    String pickupDate,
    String pickupCode,
    String courierName,
    String trackingReference,
    String estimatedDeliveryDate,
    String instructions,
    String preparedAt,
    String dispatchedAt,
    String fulfilledAt

) {

    public static FulfillmentResponse from(

        DocumentSnapshot document,
        boolean showPickupCode

    ) {

        String status =
            document.getString("status");

        boolean canShowCode =
            showPickupCode &&
            "READY_FOR_PICKUP".equals(status);

        return new FulfillmentResponse(

            document.getId(),

            document.getString("fulfillmentMethod"),

            status,

            document.getString("paymentStatus"),

            document.getString("pickupCampus"),

            document.getString("pickupLocation"),

            document.getString("pickupDate"),

            canShowCode
                ? document.getString("pickupCode")
                : null,

            document.getString("courierName"),

            document.getString("trackingReference"),

            document.getString("estimatedDeliveryDate"),

            document.getString("fulfillmentInstructions"),

            formatTimestamp(
                document.getTimestamp("preparedAt")
            ),

            formatTimestamp(
                document.getTimestamp("dispatchedAt")
            ),

            formatTimestamp(
                document.getTimestamp("fulfilledAt")
            )
        );
    }

    private static String formatTimestamp(
        Timestamp timestamp
    ) {

        return timestamp == null

            ? null

            : timestamp.toDate()
                .toInstant()
                .toString();
    }
}
