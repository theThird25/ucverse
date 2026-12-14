
package com.ucverse.merch.repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;

import com.ucverse.merch.dto.VerificationRequest;
import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.dto.VerificationReviewRequest;

import com.ucverse.merch.model.StudentVerificationStatus;
import com.ucverse.merch.security.AuthPrincipal;

@Repository
public class VerificationRepository {

    private final Firestore firestore;

    private static final String CUSTOMERS =
            "customers";

    private static final String VERIFICATIONS =
            "verificationRequests";

    public VerificationRepository(
            Firestore firestore
    ) {

        this.firestore = firestore;
    }

    private CollectionReference customers() {

        return firestore.collection(CUSTOMERS);
    }

    private CollectionReference verifications() {

        return firestore.collection(VERIFICATIONS);
    }

    // Find customer by Firebase UID

    public DocumentSnapshot findCustomer(
            String customerId
    ) {

        try {

            return customers()
                    .document(customerId)
                    .get()
                    .get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Find verification request by ID

    public DocumentSnapshot findById(
            String requestId
    ) {

        try {

            return verifications()
                    .document(requestId)
                    .get()
                    .get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Retrieve all verification requests

    public List<DocumentSnapshot> findAll() {

        try {

            return verifications()
                    .orderBy(
                        "submittedAt",
                        Query.Direction.DESCENDING
                    )
                    .get()
                    .get()
                    .getDocuments()
                    .stream()
                    .map(document ->
                        (DocumentSnapshot) document
                    )
                    .toList();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Submit a new verification request

    public String submit(

            AuthPrincipal principal,

            VerificationRequest request

    ) {

        DocumentReference customerRef =
                customers().document(
                    principal.uid()
                );

        DocumentReference verificationRef =
                verifications().document();

        try {

            return firestore.runTransaction(
                transaction -> {

                    DocumentSnapshot customer =
                            transaction
                                .get(customerRef)
                                .get();

                    if (!customer.exists()) {

                        throw new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Customer profile not found."
                        );
                    }

                    String currentStatus =
                            customer.getString(
                                "verificationStatus"
                            );

                    if ("PENDING".equals(currentStatus)
                            || "VERIFIED".equals(
                                currentStatus
                            )) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "An active verification already exists."
                        );
                    }

                    Timestamp now = Timestamp.now();

                    String customerName =
                            customer.getString("name");

                    if (customerName == null
                            || customerName.isBlank()) {

                        String firstName =
                                customer.getString(
                                    "firstName"
                                );

                        String lastName =
                                customer.getString(
                                    "lastName"
                                );

                        customerName = (
                            (firstName == null
                                ? ""
                                : firstName)
                            + " "
                            + (lastName == null
                                ? ""
                                : lastName)
                        ).trim();
                    }

                    Map<String, Object> verification =
                            new HashMap<>();

                    verification.put(
                            "id",
                            verificationRef.getId()
                    );

                    verification.put(
                            "customerId",
                            principal.uid()
                    );

                    verification.put(
                            "customerName",
                            customerName
                    );

                    verification.put(
                            "email",
                            principal.email()
                    );

                    verification.put("contactNumber", customer.getString("contactNumber"));
                    verification.put(
                            "studentNumber",
                            request.studentNumber().trim()
                    );

                    verification.put(
                            "programme",
                            request.programme() == null ? "" : request.programme().trim()
                    );

                    verification.put(
                            "campus",
                            request.campus() == null ? "" : request.campus().trim()
                    );


                    verification.put(
                            "status",
                            StudentVerificationStatus
                                .PENDING.name()
                    );

                    verification.put("remarks", "");

                    verification.put(
                            "submittedAt",
                            now
                    );

                    verification.put(
                            "reviewedAt",
                            null
                    );

                    verification.put(
                            "reviewedBy",
                            null
                    );

                    Map<String, Object> customerUpdates =
                            new HashMap<>();

                    customerUpdates.put(
                            "customerType",
                            "NON_UC"
                    );

                    customerUpdates.put(
                            "verificationStatus",
                            "PENDING"
                    );

                    customerUpdates.put("studentNumber", request.studentNumber().trim());
                    customerUpdates.put(
                            "verificationRequestId",
                            verificationRef.getId()
                    );

                    customerUpdates.put(
                            "updatedAt",
                            now
                    );

                    transaction.set(
                            verificationRef,
                            verification
                    );

                    transaction.update(
                            customerRef,
                            customerUpdates
                    );

                    return verificationRef.getId();

                }
            ).get();

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Approve or reject a verification request

    public VerificationResponse review(

            String requestId,

            VerificationReviewRequest request,

            String administratorUid,
            String studentIdPattern

    ) {

        if (request.status()
                != StudentVerificationStatus.VERIFIED
                && request.status()
                != StudentVerificationStatus.REJECTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid verification decision."
            );
        }

        if (request.status()
                == StudentVerificationStatus.REJECTED
                && (request.remarks() == null
                    || request.remarks().isBlank())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection remarks are required."
            );
        }

        DocumentReference verificationRef =
                verifications().document(requestId);

        try {

            firestore.runTransaction(
                transaction -> {

                    DocumentSnapshot verification =
                            transaction
                                .get(verificationRef)
                                .get();

                    if (!verification.exists()) {

                        throw new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Verification request not found."
                        );
                    }

                    String currentStatus =
                            verification.getString(
                                "status"
                            );

                    boolean revoke = Boolean.TRUE.equals(request.revoke());
                    if (revoke && request.status() != StudentVerificationStatus.REJECTED) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid revocation.");
                    }
                    if (!(revoke ? "VERIFIED" : "PENDING").equals(currentStatus)) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "This request has already been reviewed."
                        );
                    }

                    String customerId =
                            verification.getString(
                                "customerId"
                            );

                    if (customerId == null
                            || customerId.isBlank()) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Invalid customer reference."
                        );
                    }

                    DocumentReference customerRef =
                            customers().document(
                                customerId
                            );

                    DocumentSnapshot customer =
                            transaction
                                .get(customerRef)
                                .get();

                    if (!customer.exists()) {

                        throw new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Customer profile not found."
                        );
                    }

                    if (!requestId.equals(
                            customer.getString(
                                "verificationRequestId"
                            )
                        ) || !currentStatus.equals(
                            customer.getString(
                                "verificationStatus"
                            )
                        )) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "This verification request is no longer active."
                        );
                    }

                    Timestamp now = Timestamp.now();

                    if (request.status() == StudentVerificationStatus.VERIFIED) {
                        String number = verification.getString("studentNumber");
                        if (number == null || number.isBlank() || !number.matches(studentIdPattern)) {
                            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid student number format.");
                        }
                        // Include legacy verified profiles and serialize competing approvals.
                        var matches = transaction.get(customers().whereEqualTo("studentNumber", number)).get();
                        for (var match : matches.getDocuments()) {
                            if (!customerId.equals(match.getId())
                                    && "VERIFIED".equals(match.getString("verificationStatus"))) {
                                throw new ResponseStatusException(HttpStatus.CONFLICT,
                                        "This student number is already verified for another account.");
                            }
                        }
                        String key = java.util.UUID.nameUUIDFromBytes(number.getBytes(
                                java.nio.charset.StandardCharsets.UTF_8)).toString();
                        var claim = firestore.collection("verifiedStudentNumbers").document(key);
                        var owner = transaction.get(claim).get();
                        if (owner.exists() && !customerId.equals(owner.getString("customerId"))) {
                            throw new ResponseStatusException(HttpStatus.CONFLICT,
                                    "This student number is already verified for another account.");
                        }
                        transaction.set(claim, Map.of("customerId", customerId));
                    }
                    if (revoke) {
                        String number = verification.getString("studentNumber");
                        if (number != null && !number.isBlank()) {
                            String key = java.util.UUID.nameUUIDFromBytes(number.getBytes(
                                    java.nio.charset.StandardCharsets.UTF_8)).toString();
                            var claim = firestore.collection("verifiedStudentNumbers").document(key);
                            var owner = transaction.get(claim).get();
                            if (customerId.equals(owner.getString("customerId"))) transaction.delete(claim);
                        }
                    }
                    String newStatus =
                            request.status().name();

                    String remarks =
                            request.remarks() == null
                                ? ""
                                : request.remarks().trim();

                    Map<String, Object> verificationUpdates =
                            new HashMap<>();

                    if (revoke) {
                        verificationUpdates.put("approvedAt", verification.getTimestamp("reviewedAt"));
                        verificationUpdates.put("approvedBy", verification.getString("reviewedBy"));
                        verificationUpdates.put("approvalRemarks", verification.getString("remarks"));
                    }
                    verificationUpdates.put(
                            "status",
                            newStatus
                    );

                    verificationUpdates.put(
                            "remarks",
                            remarks
                    );

                    verificationUpdates.put(
                            "reviewedAt",
                            now
                    );

                    verificationUpdates.put(
                            "reviewedBy",
                            administratorUid
                    );

                    Map<String, Object> customerUpdates =
                            new HashMap<>();

                    customerUpdates.put(
                            "verificationStatus",
                            newStatus
                    );

                    customerUpdates.put(
                            "updatedAt",
                            now
                    );

                    if (request.status()
                            == StudentVerificationStatus
                                .VERIFIED) {

                        customerUpdates.put(
                                "customerType",
                                "UC_STUDENT"
                        );

                        customerUpdates.put(
                                "studentNumber",
                                verification.getString(
                                    "studentNumber"
                                )
                        );

                        customerUpdates.put(
                                "programme",
                                verification.getString(
                                    "programme"
                                )
                        );

                        customerUpdates.put(
                                "campus",
                                verification.getString(
                                    "campus"
                                )
                        );

                    } else {

                        customerUpdates.put(
                                "customerType",
                                "NON_UC"
                        );
                    }

                    transaction.update(
                            verificationRef,
                            verificationUpdates
                    );

                    transaction.update(
                            customerRef,
                            customerUpdates
                    );

                    return null;

                }
            ).get();

            return VerificationResponse.forAdmin(
                    findById(requestId)
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw databaseError(exception);

        } catch (ExecutionException exception) {

            throw databaseError(exception);
        }
    }

    // Handle Firestore errors

    private ResponseStatusException databaseError(
            Exception exception
    ) {

        Throwable cause = exception;

        while (cause != null) {

            if (cause instanceof
                    ResponseStatusException response) {

                return response;
            }

            if (cause.getCause() == cause) {

                break;
            }

            cause = cause.getCause();
        }

        return new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to process verification data.",
                exception
        );
    }
}
