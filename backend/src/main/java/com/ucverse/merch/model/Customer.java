package com.ucverse.merch.model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;
import java.time.Instant;

public record Customer(
        String id,
        String name,
        String email,
        String contactNumber,
        verificationStatus verificationStatus,
        String studentIdNumber,
        Instant verificationRequestedAt,
        Instant privacyConsentAt,
        long orderCount,
        long completedTotalCentavos,
        Instant createdAt) {
    
    public customerType type() {
        return verificationStatus = VerificationStatus.VERIFIED ? CustomerType.UC_STUDENT : CustomerType.NON_UC_STUDENT;
    }   

    public static Customer from(DocumentSnapshot d) {
        return new Customer(
            d.getId(),
            d.getString("email"),
            d.getString("name"),
            d.getString("contactNumber"),
            status(d.getString("verificationStatus")),
            d.getString("studentIdNumber"),
            instant(d.getTimestamp("verificationRequestedAt")),
            instant(d.getTimestamp("privacyConsentAt")),
            num(d.getLong("orderCount")),
            num(d.getLong("completedTotalCentavos")),
            instant(d.getTimestamp("createdAt")));
    }

    private static Instant instant(Timestamp t) {
        return t == null ? null : t.toDate().toInstant();
    }

    private static long num(Long v) {
        return v == null ? 0L : v;
    }

    private static VerificationStatus status(String s) {
        try {
            return s == null ? VerificationStatus.NOT_REQUESTED : VerificationStatus.valueOf(s);
        } catch (IllegalArgumentException e) {
            return VerificationStatus.NOT_REQUESTED;
        }
    }

    }
