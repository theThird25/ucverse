package com.ucverse.merch.repository;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.QuerySnapshot;
import com.google.cloud.firestore.SetOptions;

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
            Map<String, Object> data, boolean create) {

        Object rawName = data.get("name");

        if (!(rawName instanceof String name)
                || name.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category name is required.");
        }

        String normalizedName = name
                .trim()
                .toLowerCase(Locale.ROOT);

        try {

            firestore.runTransaction(transaction -> {

                DocumentReference reference = categories().document(id);

                // Serialize name checks even when the categories collection starts empty.
                var revision = firestore.collection("counters").document("categoryNames");
                transaction.get(revision).get();
                if (transaction.get(reference).get().exists() == create) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, create
                            ? "Category identifier already exists. Refresh and choose another name."
                            : "This category no longer exists. Refresh the list.");
                }
                QuerySnapshot existingCategories = transaction.get(categories()).get();

                for (QueryDocumentSnapshot existing : existingCategories.getDocuments()) {

                    if (existing.getId().equals(id)) {
                        continue;
                    }

                    String existingName = existing.getString("name");

                    if (existingName != null
                            && existingName.trim()
                                    .toLowerCase(Locale.ROOT)
                                    .equals(normalizedName)) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "A category with this name already exists.");
                    }
                }

                Map<String, Object> updatedData = new java.util.HashMap<>(data);

                updatedData.put(
                        "name",
                        name.trim());

                updatedData.put(
                        "nameLower",
                        normalizedName);

                transaction.set(revision, Map.of("updatedAt", com.google.cloud.firestore.FieldValue.serverTimestamp()));
                transaction.set(
                        reference,
                        updatedData,
                        SetOptions.merge());

                return null;

            }).get();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    public void delete(String id) {

        try {

            firestore.runTransaction(transaction -> {

                DocumentReference reference = categories().document(id);

                DocumentSnapshot category = transaction.get(reference).get();

                if (!category.exists()) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Category not found.");
                }

                Query assignedProducts = firestore
                        .collection("products")
                        .whereEqualTo("category", id)
                        .limit(1);

                QuerySnapshot products = transaction.get(
                        assignedProducts).get();

                if (!products.isEmpty()) {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "This category has assigned products. Move the products to another category before deleting it.");
                }

                transaction.delete(reference);

                return null;

            }).get();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw databaseError(e);

        } catch (ExecutionException e) {

            throw databaseError(e);
        }
    }

    private ResponseStatusException databaseError(
            Exception cause) {

        Throwable current = cause;

        while (current != null) {

            if (current instanceof ResponseStatusException exception) {

                return exception;
            }

            current = current.getCause();
        }

        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Category database is unavailable.",
                cause);
    }
}