
package com.ucverse.merch.dto;

import java.util.Map;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

public record CustomerProfileResponse(

        String id,
        String email,
        String firstName,
        String middleName,
        String lastName,
        String name,
        String username,
        String contactNumber,
        String dateOfBirth,
        String gender,
        String genderDescription,
        Map<String, Object> location,
        String customerType,
        String studentNumber,
        String verificationStatus,
        Boolean emailVerified,
        long orderCount,
        String createdAt,
        String updatedAt

) {

    @SuppressWarnings("unchecked")
    public static CustomerProfileResponse from(
            DocumentSnapshot document,
            Boolean emailVerified
    ) {

        Object rawLocation = document.get("location");

        Map<String, Object> location =
                rawLocation instanceof Map<?, ?>
                        ? (Map<String, Object>) rawLocation
                        : Map.of();

        String status = document.getString(
                "verificationStatus"
        );

        if (status == null || "UNVERIFIED".equals(status)) {
            status = "NOT_REQUESTED";
        }

        String customerType =
                "VERIFIED".equals(status)
                        ? "UC_STUDENT"
                        : "NON_UC";

        Long orderCount = document.getLong("orderCount");

        return new CustomerProfileResponse(
                document.getId(),
                document.getString("email"),
                document.getString("firstName"),
                document.getString("middleName"),
                document.getString("lastName"),
                document.getString("name"),
                document.getString("username"),
                document.getString("contactNumber"),
                document.getString("dateOfBirth"),
                document.getString("gender"),
                document.getString("genderDescription"),
                location,
                customerType,
                document.getString("studentNumber"),
                status,
                emailVerified,
                orderCount == null ? 0 : orderCount,
                timestamp(document.getTimestamp("createdAt")),
                timestamp(document.getTimestamp("updatedAt"))
        );
    }

    private static String timestamp(Timestamp value) {
        return value == null
                ? null
                : value.toDate().toInstant().toString();
    }
}
