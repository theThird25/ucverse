package com.ucverse.merch.repository;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.*;
import com.ucverse.merch.service.PaymentExpirationService;
import com.ucverse.merch.service.HostedDiagnostics;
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
            throw storageFailure(null, "INTERRUPTED");
        } catch (ExecutionException e) {
            throw storageFailure(null, "LOOKUP_OR_ACK");
        }
    }

    public void acknowledge(String event) {
        try {
            db.collection("hostedEvents").document(event).set(Map.of("processed", true)).get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw storageFailure(null, "INTERRUPTED");
        } catch (ExecutionException e) {
            throw storageFailure(null, "LOOKUP_OR_ACK");
        }
    }

    public String owner(String id) {
        try {
            var attempt = db.collection("hostedAttempts").document(id).get().get();
            if (!attempt.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No hosted attempt found.");
            return attempt.getString("uid");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw storageFailure(null, "INTERRUPTED");
        } catch (ExecutionException e) {
            throw storageFailure(null, "LOOKUP_OR_ACK");
        }
    }

    public record Attempt(String reference, long amount, String session, String token, String status) {
        @Override public String toString() { return "Hosted attempt " + status; }
    }

    // Only the creator that owns the current reservation can release a confirmed rejection.
    public void recordFailure(String id, Attempt before, HostedDiagnostics.Failure failure) {
        var ref = db.collection("hostedAttempts").document(id);
        var order = db.collection("orders").document(id);
        try {
            db.runTransaction(tx -> {
                var a = tx.get(ref).get();
                var o = tx.get(order).get();
                if (!a.exists() || !o.exists() || !before.token().equals(a.getString("token"))
                        || !before.reference().equals(o.getString("reference"))
                        || !Objects.equals(before.session(), a.getString("session"))
                        || !"PENDING".equals(o.getString("status")) || "PAID".equals(o.getString("paymentStatus")))
                    return false;
                boolean retry = before.session() == null && "CREATING".equals(before.status()) && failure.rejected;
                tx.update(ref, Map.of("state", retry ? "REJECTED" : "VERIFYING",
                        "failureClassification", failure.classification, "httpStatus", failure.http,
                        "retrySafe", retry, "updatedAt", Timestamp.now()));
                if (before.session() == null) tx.update(order, "paymentReviewRequired", !retry);
                return true;
            }).get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw storageFailure(before, "FAILURE_WRITE");
        } catch (ExecutionException e) {
            throw storageFailure(before, "FAILURE_WRITE");
        }
    }

    private static ResponseStatusException storageFailure(Attempt before, String stage) {
        HostedDiagnostics.record(before == null ? null : before.reference(), stage, "VERIFYING", "FIRESTORE",
                before != null && "CREATING".equals(before.status()), 0,
                before != null && before.session() != null, "-", "-");
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Checkout temporarily unavailable.");
    }

    public Attempt transact(String id, String uid, boolean create, Attempt before, Session evidence) {
        var order = db.collection("orders").document(id);
        var attempt = db.collection("hostedAttempts").document(id);
        String token = UUID.randomUUID().toString();
        try {
            Attempt result = db.runTransaction(tx -> {
                var o = tx.get(order).get();
                var a = tx.get(attempt).get();
                if (!o.exists() || !uid.equals(o.getString("customerId")))
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found.");
                if (!"PAYMONGO_TEST".equals(o.getString("paymentProcessor"))
                        || !"ONLINE_PAYMENT".equals(o.getString("paymentMethod")))
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "This order does not use hosted checkout.");
                String reference = o.getString("reference");
                Long amount = o.getLong("totalCentavos");
                if (reference == null || reference.isBlank() || amount == null || amount <= 0
                        || o.getTimestamp("createdAt") == null) throw conflict();
                var now = Timestamp.now();
                boolean eligible = "PENDING".equals(o.getString("status"))
                        && Set.of("UNPAID","FAILED").contains(o.getString("paymentStatus"))
                        && !PaymentExpirationService.expired(o.getTimestamp("createdAt"), now, 30);
                if (before == null && "PAID".equals(o.getString("paymentStatus")))
                    return new Attempt(reference, amount, a.exists() ? a.getString("session") : null, null, "PAID");
                String closed = "CANCELLED".equals(o.getString("status"))
                        && !"Online payment expired.".equals(o.getString("cancellationReason")) ? "CANCELLED" : "EXPIRED";
                if (!a.exists()) {
                    if (before != null) throw conflict();
                    if (Boolean.TRUE.equals(o.getBoolean("hostedAttemptStarted")))
                        return new Attempt(reference, amount, null, null, "VERIFYING");
                    if (!eligible || !create)
                        return new Attempt(reference, amount, null, null, eligible ? "NOT_STARTED" : closed);
                    tx.update(order, Map.of("hostedAttemptStarted", true, "paymentReviewRequired", true));
                    tx.create(attempt, Map.of("uid", uid, "reference", reference, "amount", amount,
                            "token", token, "createdAt", now, "state", "CREATING", "retrySafe", false));
                    return new Attempt(reference, amount, null, token, "CREATING");
                }
                String session = a.getString("session");
                String saved = a.getString("token");
                if (!uid.equals(a.getString("uid")) || !reference.equals(a.getString("reference"))
                        || !amount.equals(a.getLong("amount"))) throw conflict();
                if (before == null) {
                    if (saved == null) throw conflict();
                    if (session == null) {
                        if ("REJECTED".equals(a.getString("state")) && Boolean.TRUE.equals(a.getBoolean("retrySafe"))) {
                            if (!eligible || !create)
                                return new Attempt(reference, amount, null, saved, eligible ? "RETRYABLE" : closed);
                            tx.create(attempt.collection("rejections").document(saved), a.getData());
                            tx.update(attempt, Map.of("state", "CREATING", "token", token, "retrySafe", false,
                                    "failureClassification", FieldValue.delete(), "httpStatus", FieldValue.delete(),
                                    "updatedAt", now));
                            tx.update(order, "paymentReviewRequired", true);
                            return new Attempt(reference, amount, null, token, "CREATING");
                        }
                        if (!eligible && create) return new Attempt(reference, amount, null, saved, closed);
                        if (!Boolean.TRUE.equals(o.getBoolean("paymentReviewRequired")))
                            tx.update(order, "paymentReviewRequired", true);
                        return new Attempt(reference, amount, null, saved, "VERIFYING");
                    }
                    return new Attempt(reference, amount, session, saved, "CHECKING");
                }
                if (!before.reference().equals(reference) || before.amount() != amount
                        || !before.token().equals(saved) || !Objects.equals(session, before.session())
                        || (session != null && !session.equals(evidence.id()))) throw conflict();
                if (session == null && !"CREATING".equals(before.status()) && !"VERIFYING".equals(before.status()))
                    throw conflict();
                boolean recovered = session == null && "VERIFYING".equals(before.status()) && evidence.paidId() != null;
                if (session == null && !recovered) {
                    tx.update(attempt, "session", evidence.id());
                    if (eligible) tx.update(order, "paymentReviewRequired", false);
                }
                String status = eligible ? evidence.status() : closed;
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
                if (!status.equals(a.getString("state")) || a.contains("failureClassification")) {
                    tx.update(attempt, Map.of("state", status, "retrySafe", false, "updatedAt", now,
                            "failureClassification", FieldValue.delete(), "httpStatus", FieldValue.delete()));
                }
                return new Attempt(reference, amount, evidence.id(), saved, status);
            }).get();
            String classification = switch (result.status()) {
                case "VERIFYING" -> result.session() == null ? "UNCERTAIN_RESERVATION" : "AWAITING_EVIDENCE";
                case "RETRYABLE" -> "PREVIOUS_REJECTION";
                case "EXPIRED", "PAID", "CANCELLED", "NOT_STARTED", "REVIEW" -> result.status();
                default -> "OK";
            };
            HostedDiagnostics.record(result.reference(), before == null ? "RESERVE" : "PERSIST", result.status(),
                    classification, before != null && "CREATING".equals(before.status()),
                    evidence == null ? 0 : evidence.httpStatus(), result.session() != null, "-", "-");
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw storageFailure(before, "INTERRUPTED");
        } catch (ExecutionException e) {
            for (Throwable cause = e.getCause(); cause != null; cause = cause.getCause()) {
                if (cause instanceof ResponseStatusException rejected) {
                    HostedDiagnostics.record(before == null ? null : before.reference(), before == null ? "RESERVE" : "PERSIST",
                            "CONFLICT", "ORDER_OR_ATTEMPT_MISMATCH", false, 0, before != null && before.session() != null, "-", "-");
                    throw rejected;
                }
            }
            throw storageFailure(before, before == null ? "RESERVE" : "PERSIST");
        }
    }

    private static ResponseStatusException conflict() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Checkout records do not match. Contact the store with your order reference.");
    }
}
