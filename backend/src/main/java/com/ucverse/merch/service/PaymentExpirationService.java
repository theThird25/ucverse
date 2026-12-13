package com.ucverse.merch.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.ucverse.merch.dto.OrderStatusRequest;
import com.ucverse.merch.model.OrderStatus;
import com.ucverse.merch.repository.OrderRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class PaymentExpirationService {

    private static final Logger logger = LoggerFactory.getLogger(
            PaymentExpirationService.class);

    private final Firestore firestore;
    private final OrderRepository orderRepository;
    private final long expirationMinutes;
    private final boolean simulationEnabled;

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

        if (!simulationEnabled) {
            return;
        }

        try {

            Timestamp now = Timestamp.now();


            List<DocumentSnapshot> orders = firestore.collection("orders")
                    .whereEqualTo("status", "PENDING")
                    .get()
                    .get()
                    .getDocuments()
                    .stream()
                    .map(document -> (DocumentSnapshot) document)
                    .toList();

            for (DocumentSnapshot order : orders) {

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

                if (!expired(createdAt, now, expirationMinutes)) {
                    continue;
                }

                try {

                    AuthPrincipal customer = new AuthPrincipal(
                            customerId,
                            "",
                            false,
                            false);

                    orderRepository.updateStatus(
                            order.getId(),

                            new OrderStatusRequest(
                                    OrderStatus.CANCELLED,
                                    "Online payment expired."),

                            customer);

                    logger.info(
                            "Expired unpaid order: {}",
                            order.getId());

                } catch (Exception exception) {

                    logger.warn(
                            "Unable to expire order {}: {}",
                            order.getId(),
                            exception.getMessage());
                }
            }

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

        } catch (Exception exception) {

            logger.error(
                    "Unable to check expired payments.",
                    exception);
        }
    }
}