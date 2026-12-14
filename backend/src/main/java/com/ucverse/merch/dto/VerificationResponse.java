
package com.ucverse.merch.dto;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

import com.ucverse.merch.model.StudentVerificationStatus;

public record VerificationResponse(

    String id,

    String customerId,

    String customerName,

    String email,

    String studentNumber,
    String contactNumber,

    String programme,

    String campus,

    StudentVerificationStatus status,

    String remarks,

    String submittedAt,

    String reviewedAt,

    String reviewedBy,
    String approvedAt,
    String approvedBy,
    String approvalRemarks

) {

    public static VerificationResponse from(
            DocumentSnapshot document
    ) {

        return from(document, false);
    }

    public static VerificationResponse forAdmin(DocumentSnapshot document) {
        return from(document, true);
    }

    private static VerificationResponse from(DocumentSnapshot document, boolean admin) {
        if (document == null || !document.exists()) {
            return null;
        }

        String statusValue =
                document.getString("status");

        StudentVerificationStatus status =
                statusValue == null
                    ? StudentVerificationStatus.UNVERIFIED
                    : StudentVerificationStatus.valueOf(
                        statusValue
                    );

        return new VerificationResponse(

                document.getId(),

                document.getString("customerId"),

                document.getString("customerName"),

                document.getString("email"),

                document.getString("studentNumber"),
                document.getString("contactNumber"),

                document.getString("programme"),

                document.getString("campus"),

                status,

                document.getString("remarks"),

                formatTimestamp(
                    document.getTimestamp("submittedAt")
                ),

                formatTimestamp(
                    document.getTimestamp("reviewedAt")
                ),

                document.getString("reviewedBy"),
                admin ? formatTimestamp(document.getTimestamp("approvedAt")) : null,
                admin ? document.getString("approvedBy") : null,
                admin ? document.getString("approvalRemarks") : null
        );
    }

    private static String formatTimestamp(
            Timestamp timestamp
    ) {

        if (timestamp == null) {
            return null;
        }

        return timestamp.toString();
    }

    public String getId() {
        return id;
    }

    public String getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getEmail() {
        return email;
    }

    public String getStudentNumber() {
        return studentNumber;
    }

    public String getProgramme() {
        return programme;
    }

    public String getCampus() {
        return campus;
    }

    public StudentVerificationStatus getStatus() {
        return status;
    }

    public String getRemarks() {
        return remarks;
    }

    public String getSubmittedAt() {
        return submittedAt;
    }

    public String getReviewedAt() {
        return reviewedAt;
    }

    public String getReviewedBy() {
        return reviewedBy;
    }
}
