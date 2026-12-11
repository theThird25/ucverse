
package com.ucverse.merch.repository;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.*;

@Repository
public class ProductRepository {

    private final Firestore firestore;

    public ProductRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    private CollectionReference products() {
        return firestore.collection("products");
    }

    public String create(Map<String, Object> data) {

        try {

            DocumentReference reference =
                    products().document();

            reference.create(data).get();

            return reference.getId();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    public DocumentSnapshot findById(String id) {

        try {

            return products()
                    .document(id)
                    .get()
                    .get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    public List<QueryDocumentSnapshot> findAll(
            boolean includeInactive
    ) {

        try {

            Query query = products();

            if (!includeInactive) {

                query = query.whereEqualTo(
                        "isActive",
                        true
                );
            }

            return query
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

    public void update(
            String id,
            Map<String, Object> data
    ) {

        try {

            products()
                    .document(id)
                    .update(data)
                    .get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {
            throw databaseError(e);
        }
    }

    private ResponseStatusException databaseError(
            Exception cause
    ) {

        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Product database is unavailable.",
                cause
        );
    }
}
