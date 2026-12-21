package com.ucverse.merch.repository;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.ucverse.merch.config.FirebaseConfig;
import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.OrderStatusRequest;
import com.ucverse.merch.dto.SimulatePaymentRequest;
import com.ucverse.merch.model.*;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.PayMongoClient;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(named = "UCVERSE_EMULATOR_TEST", matches = "true")
class HostedEmulatorTest {
    private static FirebaseApp app;
    private static Firestore db;
    private final String id = UUID.randomUUID().toString();
    private final AuthPrincipal buyer = new AuthPrincipal(id, "buyer@example.test", true, false);

    @BeforeAll static void connect() throws Exception {
        // A second, disposable suite can run without touching the manual acceptance emulators.
        String project = System.getenv("FIREBASE_PROJECT_ID");
        if (project != null && project.matches("demo-hosted-[a-f0-9]{8}")) {
            assertEquals("127.0.0.1:18085", System.getenv("FIRESTORE_EMULATOR_HOST"));
            assertEquals("127.0.0.1:19099", System.getenv("FIREBASE_AUTH_EMULATOR_HOST"));
            var local = com.google.auth.oauth2.GoogleCredentials.create(new com.google.auth.oauth2.AccessToken(
                    UUID.randomUUID().toString(), new java.util.Date(Long.MAX_VALUE)));
            app = FirebaseApp.initializeApp(com.google.firebase.FirebaseOptions.builder()
                    .setCredentials(local).setProjectId(project)
                    .setFirestoreOptions(com.google.cloud.firestore.FirestoreOptions.newBuilder()
                            .setEmulatorHost("127.0.0.1:18085").setProjectId(project).build()).build(), "hosted-tests");
            db = com.google.firebase.cloud.FirestoreClient.getFirestore(app);
            var auth = com.google.firebase.auth.FirebaseAuth.getInstance(app);
            auth.createUser(new com.google.firebase.auth.UserRecord.CreateRequest().setUid("demo-buyer"));
            assertEquals("demo-buyer", auth.getUser("demo-buyer").getUid());
            return;
        }
        var config = new FirebaseConfig();
        var env = new MockEnvironment();
        env.setActiveProfiles("emulator");
        app = config.firebaseApp(System.getenv("FIREBASE_PROJECT_ID"), "", env);
        db = config.firestore(app);
        assertEquals("demo-buyer", config.firebaseAuth(app).getUser("demo-buyer").getUid());
    }

    @AfterAll static void close() {
        if (app != null) app.delete();
    }

    private static <T> List<T> race(Callable<T> task) throws Exception {
        try (var pool = Executors.newFixedThreadPool(2)) {
            var start = new CyclicBarrier(2);
            Callable<T> run = () -> { start.await(5, TimeUnit.SECONDS); return task.call(); };
            var first = pool.submit(run);
            var second = pool.submit(run);
            return List.of(first.get(45, TimeUnit.SECONDS), second.get(45, TimeUnit.SECONDS));
        }
    }

    @Test void onlyOneBuyerCanReserveTheLastUnitAndCancellationRestoresItOnce() throws Exception {
        var product = db.collection("products").document(id);
        product.create(Map.of("name", "Last unit", "sizes", List.of("M"), "stockBySize", Map.of("M", 1),
                "stock", 1, "isActive", true, "priceCentavos", 35000)).get();
        var buyers = List.of(buyer, new AuthPrincipal(id + "-other", "other@example.test", true, false));
        for (var customer : buyers) {
            db.collection("customers").document(customer.uid()).create(Map.of("customerType", "NON_UC")).get();
        }
        var orders = new OrderRepository(db, "Demo");
        var queue = new ConcurrentLinkedQueue<>(buyers);
        var results = race(() -> {
            var customer = queue.remove();
            var request = new CreateOrderRequest(id, FulfillmentMethod.PICKUP, PaymentMethod.CASH_ON_PICKUP,
                    "Demo Buyer", "09000000000", "", "", List.of(new CreateOrderRequest.Line(id, "M", 1, 35000, 1)),
                    customer.uid(), null);
            try {
                return orders.createOrder(customer, request, "WEB").customerId();
            } catch (ResponseStatusException conflict) {
                assertEquals(409, conflict.getStatusCode().value());
                return "conflict";
            }
        });
        assertEquals(1, Collections.frequency(results, "conflict"));
        var winner = buyers.stream().filter(c -> results.contains(c.uid())).findFirst().orElseThrow();
        var order = orders.findCheckout(winner.uid(), id);
        assertEquals(35000L, order.totalCentavos());
        assertEquals(0L, product.get().get().getLong("stock"));
        var cancellations = race(() -> {
            try {
                orders.updateStatus(order.id(), new OrderStatusRequest(OrderStatus.CANCELLED, "Customer request"), winner);
                return true;
            } catch (ResponseStatusException conflict) {
                assertEquals(409, conflict.getStatusCode().value());
                return false;
            }
        });
        assertEquals(1, Collections.frequency(cancellations, true));
        var restored = product.get().get();
        assertEquals(1L, restored.getLong("stock"));
        assertEquals(1L, restored.getLong("stockBySize.M"));
    }

    @Test void lostCreationExpiresOnceAndLateEvidenceRequiresReview() throws Exception {
        var product = db.collection("products").document(id);
        product.create(Map.of("name", "Demo", "sizes", List.of("M"), "stockBySize", Map.of("M", 5),
                "stock", 5, "isActive", true, "priceCentavos", 35000)).get();
        db.collection("customers").document(id).create(Map.of("customerType", "NON_UC")).get();
        var orders = new OrderRepository(db, "Demo");
        ReflectionTestUtils.setField(orders, "paymentMode", PayMongoClient.Mode.PAYMONGO_TEST);
        var body = new CreateOrderRequest(id, FulfillmentMethod.PICKUP, PaymentMethod.ONLINE_PAYMENT,
                "Demo Buyer", "09000000000", "", "", List.of(new CreateOrderRequest.Line(id, "M", 1, 35000, 5)), id, null);
        var results = race(() -> orders.createOrder(buyer, body, "WEB").id());
        String orderId = results.getFirst();
        assertEquals(orderId, results.getLast());
        assertEquals(4L, product.get().get().getLong("stock"));
        var hosted = new HostedRepository(db);
        var attempts = race(() -> hosted.transact(orderId, id, true, null, null));
        assertEquals(Set.of("CREATING", "VERIFYING"), Set.of(attempts.getFirst().status(), attempts.getLast().status()));
        var original = attempts.stream().filter(a -> a.status().equals("CREATING")).findFirst().orElseThrow();
        assertEquals(original.token(), hosted.transact(orderId, id, true, null, null).token());
        assertThrows(ResponseStatusException.class, () -> new PaymentRepository(db, 30).simulatePayment(
                buyer, orderId, new SimulatePaymentRequest(id, PaymentProvider.CARD, PaymentOutcome.SUCCESS)));
        var order = db.collection("orders").document(orderId);
        order.update("createdAt", Timestamp.ofTimeSecondsAndNanos(Timestamp.now().getSeconds() - 1801, 0)).get();
        var expiry = race(() -> {
            try { orders.expireUnpaid(orderId, id, 30); return true; }
            catch (ResponseStatusException conflict) { return false; }
        });
        assertEquals(1, Collections.frequency(expiry, true));
        assertEquals(5L, product.get().get().getLong("stock"));
        var delayed = new PayMongoClient.Session("cs_" + id, null, null);
        hosted.transact(orderId, id, true, original, delayed);
        var saved = hosted.transact(orderId, id, false, null, null);
        var paid = new PayMongoClient.Session(delayed.id(), null, "pay_" + id);
        assertEquals("REVIEW", hosted.transact(orderId, id, false, saved, paid).status());
        assertEquals("CANCELLED", order.get().get().getString("status"));
        assertEquals(5L, product.get().get().getLong("stock"));
    }

    @Test void signedEventCanFindLostSessionButOnlyVerifiedPaymentCanSettle() throws Exception {
        var order = db.collection("orders").document(id);
        order.create(Map.of("customerId", id, "status", "PENDING", "paymentMethod", "ONLINE_PAYMENT",
                "paymentProcessor", "PAYMONGO_TEST", "reference", id, "paymentStatus", "UNPAID",
                "totalCentavos", 35000, "createdAt", Timestamp.now())).get();
        var hosted = new HostedRepository(db);
        var reserved = hosted.transact(id, id, true, null, null);
        String event = "evt_" + id;
        String session = "cs_" + id;
        assertEquals(id, hosted.eventTarget(event, session, id).orderId());
        var attempt = hosted.transact(id, id, false, null, null);
        assertEquals("VERIFYING", attempt.status());
        assertEquals(reserved.token(), attempt.token());
        assertEquals("UNPAID", order.get().get().getString("paymentStatus"));
        var evidence = new PayMongoClient.Session(session, null, "pay_" + id);
        assertEquals("PAID", hosted.transact(id, id, false, attempt, evidence).status());
        hosted.acknowledge(event);
        assertNull(hosted.eventTarget(event, session, id));
        assertEquals(session, hosted.transact(id, id, false, null, null).session());
    }

    @Test void checkBeforeCreationAndLegacyUncertainReservationNeverCreateSessions() throws Exception {
        var order = db.collection("orders").document(id);
        order.create(Map.of("customerId", id, "status", "PENDING", "paymentMethod", "ONLINE_PAYMENT",
                "paymentProcessor", "PAYMONGO_TEST", "reference", id, "paymentStatus", "UNPAID",
                "totalCentavos", 35000, "createdAt", Timestamp.now())).get();
        var repo = new HostedRepository(db);
        assertEquals("NOT_STARTED", repo.transact(id, id, false, null, null).status());
        var ref = db.collection("hostedAttempts").document(id);
        assertFalse(ref.get().get().exists());
        order.update("hostedAttemptStarted", true, "paymentReviewRequired", true).get();
        ref.create(Map.of("uid", id, "reference", id, "amount", 35000, "token", id, "createdAt", Timestamp.now())).get();
        assertEquals("VERIFYING", repo.transact(id, id, true, null, null).status());
        assertEquals(id, ref.get().get().getString("token"));
        assertThrows(ResponseStatusException.class, () -> repo.transact(id, "other", true, null, null));
    }

    @Test void onlyOneRetryAfterRejectionAndNoRetryAfterTimeout() throws Exception {
        var order = db.collection("orders").document(id);
        order.create(Map.of("customerId", id, "status", "PENDING", "paymentMethod", "ONLINE_PAYMENT",
                "paymentProcessor", "PAYMONGO_TEST", "reference", id, "paymentStatus", "UNPAID",
                "totalCentavos", 35000, "createdAt", Timestamp.now())).get();
        var repo = new HostedRepository(db);
        var first = repo.transact(id, id, true, null, null);
        var rejected = com.ucverse.merch.service.HostedDiagnostics.failure("AUTHENTICATION", true, 401);
        repo.recordFailure(id, first, rejected);
        assertEquals("RETRYABLE", repo.transact(id, id, false, null, null).status());
        var results = race(() -> repo.transact(id, id, true, null, null));
        var retry = results.stream().filter(a -> a.status().equals("CREATING")).findFirst().orElseThrow();
        assertNotEquals(first.token(), retry.token());
        assertEquals(1, results.stream().filter(a -> a.status().equals("VERIFYING")).count());
        var timeout = com.ucverse.merch.service.HostedDiagnostics.failure("TIMEOUT", false, 0);
        repo.recordFailure(id, retry, timeout);
        repo.recordFailure(id, first, rejected);
        assertEquals("VERIFYING", repo.transact(id, id, true, null, null).status());
        assertEquals(retry.token(), repo.transact(id, id, true, null, null).token());
    }

    @Test void recoveredActiveCheckoutResumesSameIdAndLeavesPaymentUnpaid() throws Exception {
        var order = db.collection("orders").document(id);
        order.create(Map.of("customerId", id, "status", "PENDING", "paymentMethod", "ONLINE_PAYMENT",
                "paymentProcessor", "PAYMONGO_TEST", "reference", id, "paymentStatus", "UNPAID",
                "totalCentavos", 35000, "createdAt", Timestamp.now())).get();
        var repo = new HostedRepository(db);
        var first = repo.transact(id, id, true, null, null);
        var checking = repo.transact(id, id, false, null, null);
        var recovered = new PayMongoClient.Session("cs_example", null, null);
        repo.transact(id, id, false, checking, recovered);
        var resumed = repo.transact(id, id, true, null, null);
        assertEquals(first.token(), resumed.token());
        assertEquals("cs_example", resumed.session());
        assertEquals("CHECKING", resumed.status());
        assertEquals("UNPAID", order.get().get().getString("paymentStatus"));
        assertFalse(order.get().get().getBoolean("paymentReviewRequired"));
    }

    @Test void duplicateSettlementCreatesOnePayment() throws Exception {
        var order = db.collection("orders").document(id);
        order.create(Map.of("customerId", id, "status", "PENDING", "paymentMethod", "ONLINE_PAYMENT",
                "paymentProcessor", "PAYMONGO_TEST", "reference", id, "paymentStatus", "UNPAID",
                "totalCentavos", 35000, "createdAt", Timestamp.now())).get();
        var hosted = new HostedRepository(db);
        var attempt = hosted.transact(id, id, true, null, null);
        hosted.transact(id, id, true, attempt, new PayMongoClient.Session("cs_" + id, null, null));
        var saved = hosted.transact(id, id, false, null, null);
        var paid = new PayMongoClient.Session(saved.session(), null, "pay_" + id);
        assertEquals(List.of("PAID", "PAID"), race(() -> hosted.transact(id, id, false, saved, paid).status()));
        assertEquals(1, db.collection("payments").whereEqualTo("orderId", id).get().get().size());
        assertEquals("PAID", order.get().get().getString("paymentStatus"));
    }
}
