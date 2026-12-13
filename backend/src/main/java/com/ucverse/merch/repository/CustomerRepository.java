
package com.ucverse.merch.repository;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;

import com.google.cloud.firestore.*;
import com.ucverse.merch.error.ApiException;

@Repository
public class CustomerRepository {

    private static final String COLLECTION = "customers";

    private final Firestore firestore;

    public CustomerRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    private CollectionReference customers() {
        return firestore.collection(COLLECTION);
    }

    public DocumentSnapshot findById(String uid) {

        try {
            return customers()
                    .document(uid)
                    .get()
                    .get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    public void createIfAbsent(
            String uid,
            Map<String, Object> data, String studentNumber
    ) {

        DocumentReference reference =
                customers().document(uid);

        try {

            firestore.runTransaction(transaction -> {

                DocumentSnapshot existing =
                        transaction.get(reference).get();

                if (!existing.exists()) {
                    if (studentNumber != null) {
                        DocumentReference verification = firestore.collection("verificationRequests").document();
                        data.put("verificationStatus", "PENDING");
                        data.put("verificationRequestId", verification.getId());
                        Map<String, Object> pending = new java.util.HashMap<>();
                        pending.put("id", verification.getId());
                        pending.put("customerId", uid);
                        pending.put("customerName", data.get("name"));
                        pending.put("email", data.get("email"));
                        pending.put("studentNumber", studentNumber);
                        pending.put("contactNumber", data.get("contactNumber"));
                        data.put("studentNumber", studentNumber);
                        pending.put("status", "PENDING");
                        pending.put("submittedAt", FieldValue.serverTimestamp());
                        for (String field : List.of("campus", "programme", "remarks")) {
                            pending.put(field, "");
                        }
                        transaction.create(verification, pending);
                    }
                    transaction.create(reference, data);
                }

                return null;

            }).get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    public void update(
            String uid,
            Map<String, Object> data
    ) {

        try {

            customers()
                    .document(uid)
                    .update(data)
                    .get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    public List<QueryDocumentSnapshot> findAll(int limit) {

        try {

            return customers()
                    .orderBy(
                            "createdAt",
                            Query.Direction.DESCENDING
                    )
                    .limit(limit)
                    .get()
                    .get()
                    .getDocuments();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    private ApiException databaseError(Exception cause) {

        return new ApiException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "DATABASE_ERROR",
                "Customer data is temporarily unavailable.",
                Map.of(),
                cause
        );
    }
}
