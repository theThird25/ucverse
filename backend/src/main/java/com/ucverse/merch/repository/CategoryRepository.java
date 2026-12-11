
package com.ucverse.merch.repository;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.*;

@Repository
public class CategoryRepository {

    private final Firestore firestore;

    public CategoryRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    private CollectionReference categories() {
        return firestore.collection("categories");
    }

    public DocumentSnapshot findById(String id) {

        try {
            return categories()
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

    public List<QueryDocumentSnapshot> findAll() {

        try {
            return categories()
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

    public void save(
            String id,
            Map<String, Object> data
    ) {

        try {
            categories()
                    .document(id)
                    .set(data, SetOptions.merge())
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
                "Category database is unavailable.",
                cause
        );
    }
}
