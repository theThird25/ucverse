package com.ucverse.merch.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.ucverse.merch.repository.OrderRepository;

@Service
public class PaymentExpirationService {

    private static final Logger logger = LoggerFactory.getLogger(
            PaymentExpirationService.class);

    @org.springframework.beans.factory.annotation.Autowired
    private HostedService hosted;

    private final Firestore firestore;
    private final OrderRepository orderRepository;
    private final long expirationMinutes;
    private final boolean simulationEnabled;
    @Value("${APP_PAYMENT_MODE:SIMULATED}")
    private PayMongoClient.Mode mode;

    public PaymentExpirationService(
            Firestore firestore,
            OrderRepository orderRepository,

            @Value("${app.payment.expiration-minutes:30}") long expirationMinutes,

            @Value("${app.payment.simulation-enabled:false}") boolean simulationEnabled) {
        this.firestore = firestore;
        this.orderRepository = orderRepository;
        this.expirationMinutes = expirationMinutes;
        this.simulationEnabled = simulationEnabled;
    }

    public static boolean expired(Timestamp created, Timestamp now, long minutes) {
        if (created == null) return true;
        long elapsed = now.getSeconds() - created.getSeconds();
        long seconds = Math.multiplyExact(minutes, 60L);
        return elapsed > seconds || (elapsed == seconds && now.getNanos() >= created.getNanos());
    }

    @Scheduled(fixedDelay = 60000)
    public void expireUnpaidOrders() {

        if (!simulationEnabled && mode != PayMongoClient.Mode.PAYMONGO_TEST) {
            return;
        }

        try {

            Timestamp now = Timestamp.now();


            var orders = firestore.collection("orders")
                    .whereEqualTo("status", "PENDING")
                    .get()
                    .get()
                    .getDocuments();
            expirePending(orders, now);

        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        } catch (Exception exception) {
            logger.error("Unable to check expired payments.");
        }
    }

    void expirePending(Iterable<? extends DocumentSnapshot> orders, Timestamp now) {
        for (DocumentSnapshot order : orders) {
            try {

                String paymentMethod = order.getString("paymentMethod");

                String paymentStatus = order.getString("paymentStatus");

                Timestamp createdAt = order.getTimestamp("createdAt");

                String customerId = order.getString("customerId");

                if (!"ONLINE_PAYMENT".equals(paymentMethod)) {
                    continue;
                }

                if (!"UNPAID".equals(paymentStatus)
                        && !"FAILED".equals(paymentStatus)) {
                    continue;
                }

                if (createdAt == null
                        || customerId == null
                        || customerId.isBlank()) {
                    continue;
                }

                // Release stock independently of the gateway, including after lost creates.
                if (expired(createdAt, now, expirationMinutes)) {
                    orderRepository.expireUnpaid(order.getId(), customerId, expirationMinutes);
                } else if ("PAYMONGO_TEST".equals(order.getString("paymentProcessor"))
                        && Boolean.TRUE.equals(order.getBoolean("hostedAttemptStarted"))
                        && !Boolean.TRUE.equals(order.getBoolean("paymentReviewRequired"))) {
                    hosted.processOrder(customerId, order.getId(), false);
                }
            } catch (RuntimeException exception) {
                logger.warn("Unable to expire order {}", order.getId());
            }
        }
    }
}
