package com.ucverse.merch.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;
import com.ucverse.merch.dto.DashboardResponse;
import com.ucverse.merch.repository.ReportRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class DashboardService {

    private final ReportRepository repository;

    public DashboardService(
            ReportRepository repository) {

        this.repository = repository;
    }

    public DashboardResponse getDashboard(
            AuthPrincipal principal) {

        if (principal == null ||
                !principal.admin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Administrator access is required.");
        }

        List<DocumentSnapshot> products = repository.getProducts();

        List<DocumentSnapshot> orders = repository.getOrders();

        List<DocumentSnapshot> customers = repository.getCustomers();

        List<DocumentSnapshot> verifications = repository.getVerifications();

        long activeProducts = 0;

        long lowStockProducts = 0;

        long outOfStockProducts = 0;

        List<DashboardResponse.InventoryAlert> inventoryAlerts = new ArrayList<>();

        for (DocumentSnapshot product : products) {

            boolean active = Boolean.TRUE.equals(
                    product.getBoolean("isActive"));

            if (!active) {
                continue;
            }

            activeProducts++;

            long stock = number(
                    product.get("stock"));

            long threshold = product.get("lowStockThreshold") == null
                    ? 5
                    : number(
                            product.get("lowStockThreshold"));

            if (stock == 0) {

                outOfStockProducts++;

            } else if (stock <= threshold) {

                lowStockProducts++;
            }

            if (stock <= threshold) {

                inventoryAlerts.add(

                        new DashboardResponse.InventoryAlert(

                                product.getId(),

                                text(product.get("name")),

                                stock,

                                threshold));
            }
        }

        long pendingOrders = 0;

        long completedOrders = 0;
        long pickupOrders = 0;
        long deliveryOrders = 0;

        long cancelledOrders = 0;

        long processingOrders = 0;

        long totalSalesCentavos = 0;

        List<DashboardResponse.RecentOrder> recentOrders = new ArrayList<>();

        for (DocumentSnapshot order : orders) {

            String status = text(order.get("status"));
            switch (text(order.get("fulfillmentMethod"))) {
                case "PICKUP" -> pickupOrders++;
                case "DELIVERY" -> deliveryOrders++;
            }

            switch (status) {

                case "PENDING" ->
                    pendingOrders++;

                case "COMPLETED" -> {

                    completedOrders++;

                    totalSalesCentavos += number(
                            order.get("totalCentavos"));
                }

                case "CANCELLED" ->
                    cancelledOrders++;

                case "CONFIRMED",
                        "PREPARING",
                        "READY_FOR_PICKUP",
                        "SHIPPED",
                        "PROCESSING",
                        "OUT_FOR_DELIVERY" ->

                    processingOrders++;

                default -> {
                }
            }

            recentOrders.add(

                    new DashboardResponse.RecentOrder(

                            order.getId(),

                            text(order.get("reference")),

                            text(order.get("customerName")),

                            status,

                            text(order.get("paymentStatus")),

                            number(order.get("totalCentavos")),

                            timestamp(order.get("createdAt"))));
        }

        long verifiedStudents = customers
                .stream()
                .filter(customer ->

                "UC_STUDENT".equals(
                        customer.getString("customerType"))

                        &&

                        "VERIFIED".equals(
                                customer.getString("verificationStatus")))
                .count();

        long pendingVerifications = verifications
                .stream()
                .filter(verification ->

                "PENDING".equals(
                        verification.getString("status")))
                .count();

        recentOrders.sort(

                Comparator.comparing(

                        (
                                DashboardResponse.RecentOrder order) -> parseInstant(order.createdAt())

                ).reversed());

        inventoryAlerts.sort(

                Comparator.comparingLong(
                        DashboardResponse.InventoryAlert::stock));

        return new DashboardResponse(

                products.size(),

                activeProducts,

                products.size() - activeProducts,

                orders.size(),

                pendingOrders,

                completedOrders,

                cancelledOrders,

                processingOrders,

                customers.size(),

                verifiedStudents,
                customers.stream().filter(c -> "NON_UC".equals(c.getString("customerType"))).count(),
                pickupOrders,
                deliveryOrders,

                pendingVerifications,

                totalSalesCentavos,

                lowStockProducts,

                outOfStockProducts,

                recentOrders.stream()
                        .limit(10)
                        .toList(),

                inventoryAlerts.stream()
                        .limit(10)
                        .toList(),

                Instant.now().toString());


    }

    private long number(Object value) {

        if (value instanceof Number number) {

            return number.longValue();
        }

        return 0;
    }

    private String text(Object value) {

        return value == null
                ? ""
                : value.toString();
    }

    private String timestamp(Object value) {

        if (value instanceof Timestamp timestamp) {

            return timestamp.toString();
        }

        return text(value);
    }

    private Instant parseInstant(String value) {

        try {

            return Instant.parse(value);

        } catch (Exception exception) {

            return Instant.EPOCH;
        }
    }
}