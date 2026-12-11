package com.ucverse.merch.repository;

import java.util.List;
import java.util.concurrent.ExecutionException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;

@Repository
public class ReportRepository {

    private final Firestore firestore;

    public ReportRepository(Firestore firestore) {

        this.firestore = firestore;
    }

    public List<DocumentSnapshot> getOrders() {

        return readCollection("orders");
    }

    public List<DocumentSnapshot> getProducts() {

        return readCollection("products");
    }

    public List<DocumentSnapshot> getCustomers() {

        return readCollection("customers");
    }

    public List<DocumentSnapshot> getVerifications() {

        return readCollection("verificationRequests");
    }

    private List<DocumentSnapshot> readCollection(
        String collection
    ) {

        try {

            return List.copyOf(

                firestore.collection(collection)
                    .get()
                    .get()
                    .getDocuments()
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Report generation interrupted.",
                exception
            );

        } catch (ExecutionException exception) {

            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Unable to retrieve report data.",
                exception
            );
        }
    }
}