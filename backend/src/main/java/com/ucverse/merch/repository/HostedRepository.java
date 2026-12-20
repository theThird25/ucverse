package com.ucverse.merch.repository;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.*;
import com.ucverse.merch.service.PaymentExpirationService;
import com.ucverse.merch.service.PayMongoClient.Session;
import java.util.*;
import java.util.concurrent.ExecutionException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

@Repository
public class HostedRepository {
    private final Firestore db;
    public HostedRepository(Firestore db) { this.db = db; }

    public record Target(String orderId, String uid) {}

    public Target eventTarget(String event, String session, String reference) {
        try {
            if (db.collection("hostedEvents").document(event).get().get().exists()) return null;
            var attempts = db.collection("hostedAttempts").whereEqualTo("session", session)
                    .limit(2).get().get().getDocuments();
            if (attempts.isEmpty() && reference != null && !reference.isBlank()) {
                attempts = db.collection("hostedAttempts").whereEqualTo("reference", reference)
                        .limit(2).get().get().getDocuments();
                if (attempts.size() != 1 || attempts.getFirst().getString("session") != null) throw conflict();
            }
            if (attempts.size() != 1) throw conflict();
            var attempt = attempts.getFirst();
            return new Target(attempt.getId(), attempt.getString("uid"));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw conflict();
        } catch (ExecutionException e) {
            throw conflict();
        }
    }

    public void acknowledge(String event) {
        try {
            db.collection("hostedEvents").document(event).set(Map.of("processed", true)).get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw conflict();
        } catch (ExecutionException e) {
            throw conflict();
        }
    }

    public String owner(String id) {
        try {
            var attempt = db.collection("hostedAttempts").document(id).get().get();
            if (!attempt.exists()) throw conflict();
            return attempt.getString("uid");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw conflict();
        } catch (ExecutionException e) {
            throw conflict();
        }
    }

    public record Attempt(String reference, long amount, String session, String token, String status) {}

    public Attempt transact(String id, String uid, boolean create, Attempt before, Session evidence) {
        var order = db.collection("orders").document(id);
        var attempt = db.collection("hostedAttempts").document(id);
        String token = UUID.randomUUID().toString();
        try {
            return db.runTransaction(tx -> {
                var o = tx.get(order).get();
                var a = tx.get(attempt).get();
                if (!o.exists() || !uid.equals(o.getString("customerId"))
                        || !"PAYMONGO_TEST".equals(o.getString("paymentProcessor"))
                        || !"ONLINE_PAYMENT".equals(o.getString("paymentMethod"))) throw conflict();
                String reference = o.getString("reference");
                Long amount = o.getLong("totalCentavos");
                if (reference == null || reference.isBlank() || amount == null || amount <= 0
                        || o.getTimestamp("createdAt") == null) throw conflict();
                var now = Timestamp.now();
                boolean eligible = "PENDING".equals(o.getString("status"))
                        && Set.of("UNPAID","FAILED").contains(o.getString("paymentStatus"))
                        && !PaymentExpirationService.expired(o.getTimestamp("createdAt"), now, 30);
                if (!a.exists()) {
                    if (!create || !eligible || before != null) throw conflict();
                    tx.update(order, Map.of("hostedAttemptStarted", true, "paymentReviewRequired", true));
                    tx.create(attempt, Map.of("uid", uid, "reference", reference, "amount", amount,
                            "token", token, "createdAt", now));
                    return new Attempt(reference, amount, null, token, "CREATING");
                }
                String session = a.getString("session");
                String saved = a.getString("token");
                if (!uid.equals(a.getString("uid")) || !reference.equals(a.getString("reference"))
                        || !amount.equals(a.getLong("amount"))) throw conflict();
                if (before == null) {
                    if (saved == null) throw conflict();
                    if (session == null) {
                        if (!Boolean.TRUE.equals(o.getBoolean("paymentReviewRequired")))
                            tx.update(order, "paymentReviewRequired", true);
                        return new Attempt(reference, amount, null, saved, "VERIFYING");
                    }
                    return new Attempt(reference, amount, session, saved, "CHECKING");
                }
                if (!before.reference().equals(reference) || before.amount() != amount
                        || !before.token().equals(saved) || !Objects.equals(session, before.session())
                        || (session != null && !session.equals(evidence.id()))) throw conflict();
                if (session == null && !"CREATING".equals(before.status())
                        && (!"VERIFYING".equals(before.status()) || evidence.paidId() == null)) throw conflict();
                boolean recovered = session == null && "VERIFYING".equals(before.status()) && evidence.paidId() != null;
                if (session == null && !recovered) {
                    tx.update(attempt, "session", evidence.id());
                    if (eligible) tx.update(order, "paymentReviewRequired", false);
                }
                String status = eligible ? "PENDING" : "CLOSED";
                if ((session != null || recovered) && evidence.paidId() != null) {
                    var payment = db.collection("payments").document(evidence.paidId());
                    var previous = tx.get(payment).get();
                    if (recovered) tx.update(attempt, "session", evidence.id());
                    if (previous.exists() && id.equals(previous.getString("orderId"))
                            && payment.getId().equals(o.getString("paidPaymentId"))) {
                        status = "PAID";
                    } else if (previous.exists() || !eligible) {
                        tx.update(attempt, "reviewPaymentId", payment.getId());
                        tx.update(order, "paymentReviewRequired", true);
                        status = "REVIEW";
                    } else {
                        var data = new HashMap<String,Object>();
                        data.put("reference", payment.getId());
                        data.put("orderId", id);
                        data.put("customerId", uid);
                        data.put("provider", evidence.channel());
                        data.put("operation", "PAYMENT");
                        data.put("status", "PAID");
                        data.put("amountCentavos", amount);
                        data.put("simulated", false);
                        data.put("remarks", "PayMongo Test Mode");
                        data.put("performedBy", uid);
                        data.put("createdAt", now);
                        tx.create(payment, data);
                        tx.update(order, Map.of("paymentStatus", "PAID", "paidAt", now, "updatedAt", now,
                                "latestPaymentId", payment.getId(), "paidPaymentId", payment.getId(), "paymentReviewRequired", false));
                        status = "PAID";
                    }
                }
                return new Attempt(reference, amount, evidence.id(), saved, status);
            }).get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw conflict();
        } catch (ExecutionException e) {
            throw conflict();
        }
    }

    private static ResponseStatusException conflict() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Checkout unavailable or awaiting review.");
    }
}
