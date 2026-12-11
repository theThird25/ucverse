package com.ucverse.merch.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;

import com.ucverse.merch.dto.ReportResponse;
import com.ucverse.merch.repository.ReportRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class ReportService {

    private static final ZoneId PH_ZONE =
        ZoneId.of("Asia/Manila");

    private static final long CACHE_SECONDS = 60;

    private final ReportRepository repository;

    private final Map<String, CachedReport> cache =
        new LinkedHashMap<>();

    public ReportService(
        ReportRepository repository
    ) {

        this.repository = repository;
    }

    private record CachedReport(

        ReportResponse report,
        Instant expiresAt

    ) {}

    private static class SalesBucket {

        long revenue;
        long orders;
        long units;
    }

    private static class ProductBucket {

        String id;
        String name;
        long units;
        long revenue;

        ProductBucket(
            String id,
            String name
        ) {

            this.id = id;
            this.name = name;
        }
    }

    public synchronized ReportResponse getReport(

        AuthPrincipal principal,
        LocalDate startDate,
        LocalDate endDate

    ) {

        requireAdmin(principal);

        LocalDate today =
            LocalDate.now(PH_ZONE);

        LocalDate end =
            endDate == null ? today : endDate;

        LocalDate start =
            startDate == null
                ? end.minusDays(29)
                : startDate;

        validateDates(start, end);

        String cacheKey =
            start + ":" + end;

        Instant now = Instant.now();

        cache.entrySet().removeIf(
            entry ->
                !entry.getValue()
                    .expiresAt()
                    .isAfter(now)
        );

        CachedReport cached =
            cache.get(cacheKey);

        if (cached != null) {

            return cached.report();
        }

        ReportResponse report =
            generateReport(start, end);

        if (cache.size() >= 20) {

            cache.clear();
        }

        cache.put(

            cacheKey,

            new CachedReport(

                report,

                Instant.now()
                    .plusSeconds(CACHE_SECONDS)
            )
        );

        return report;
    }

    private ReportResponse generateReport(

        LocalDate start,
        LocalDate end

    ) {

        List<DocumentSnapshot> orders =
            repository.getOrders();

        List<DocumentSnapshot> products =
            repository.getProducts();

        List<DocumentSnapshot> customers =
            repository.getCustomers();

        List<DocumentSnapshot> verifications =
            repository.getVerifications();

        Map<String, SalesBucket> dailySales =
            new LinkedHashMap<>();

        Map<String, Long> dailyRegistrations =
            new LinkedHashMap<>();

        Map<String, ProductBucket> productSales =
            new HashMap<>();

        Map<String, Long> orderStatuses =
            new LinkedHashMap<>();

        Map<String, Long> paymentStatuses =
            new LinkedHashMap<>();

        Map<String, Long> verificationStatuses =
            new LinkedHashMap<>();

        for (

            LocalDate day = start;

            !day.isAfter(end);

            day = day.plusDays(1)

        ) {

            dailySales.put(
                day.toString(),
                new SalesBucket()
            );

            dailyRegistrations.put(
                day.toString(),
                0L
            );
        }

        for (String status : List.of(

            "PENDING",
            "PROCESSING",
            "READY_FOR_PICKUP",
            "OUT_FOR_DELIVERY",
            "COMPLETED",
            "CANCELLED"

        )) {

            orderStatuses.put(status, 0L);
        }

        for (String status : List.of(

            "UNPAID",
            "PAID",
            "FAILED",
            "REFUNDED"

        )) {

            paymentStatuses.put(status, 0L);
        }

        for (String status : List.of(

            "UNVERIFIED",
            "PENDING",
            "VERIFIED",
            "REJECTED"

        )) {

            verificationStatuses.put(status, 0L);
        }

        long totalRevenue = 0;
        long merchandiseRevenue = 0;
        long deliveryRevenue = 0;

        long totalOrders = 0;
        long completedOrders = 0;
        long revenueOrders = 0;
        long pendingOrders = 0;
        long processingOrders = 0;
        long cancelledOrders = 0;
        long productsSold = 0;

        // Order and sales calculations.

        for (DocumentSnapshot order : orders) {

            String status =
                text(order.get("status"));

            String paymentStatus =
                text(order.get("paymentStatus"));

            LocalDate createdDate =
                localDate(order.get("createdAt"));

            if (withinRange(
                createdDate,
                start,
                end
            )) {

                totalOrders++;

                orderStatuses.merge(
                    status,
                    1L,
                    Long::sum
                );

                paymentStatuses.merge(
                    paymentStatus,
                    1L,
                    Long::sum
                );

                switch (status) {

                    case "PENDING" ->
                        pendingOrders++;

                    case "PROCESSING" ->
                        processingOrders++;

                    case "CANCELLED" ->
                        cancelledOrders++;

                    default -> {}
                }
            }

            if (!"COMPLETED".equals(status)) {

                continue;
            }

            LocalDate completedDate =
                getCompletionDate(order);

            if (!withinRange(
                completedDate,
                start,
                end
            )) {

                continue;
            }

            completedOrders++;

            if (!"PAID".equals(paymentStatus)) {

                continue;
            }

            revenueOrders++;

            long total =
                number(order.get("totalCentavos"));

            long subtotal =
                number(order.get("subtotalCentavos"));

            long deliveryFee =
                number(order.get("deliveryFeeCentavos"));

            totalRevenue += total;
            merchandiseRevenue += subtotal;
            deliveryRevenue += deliveryFee;

            SalesBucket bucket =
                dailySales.get(
                    completedDate.toString()
                );

            bucket.revenue += total;
            bucket.orders++;

            Object rawItems =
                order.get("items");

            if (!(rawItems instanceof List<?> items)) {

                continue;
            }

            for (Object rawItem : items) {

                if (!(rawItem instanceof Map<?, ?> item)) {

                    continue;
                }

                String productId =
                    text(item.get("productId"));

                String productName =
                    text(item.get("productName"));

                long quantity =
                    number(item.get("quantity"));

                long unitPrice =
                    number(item.get("unitPriceCentavos"));

                if (productId.isBlank() ||
                    quantity <= 0) {

                    continue;
                }

                long lineRevenue =
                    quantity * unitPrice;

                productsSold += quantity;

                bucket.units += quantity;

                ProductBucket product =
                    productSales.computeIfAbsent(

                        productId,

                        id -> new ProductBucket(
                            id,
                            productName
                        )
                    );

                product.units += quantity;
                product.revenue += lineRevenue;
            }
        }

        // Inventory calculations.

        long activeProducts = 0;
        long inactiveProducts = 0;
        long lowStockProducts = 0;
        long outOfStockProducts = 0;
        long totalStock = 0;

        List<ReportResponse.InventoryAlert> alerts =
            new ArrayList<>();

        for (DocumentSnapshot product : products) {

            boolean active =
                Boolean.TRUE.equals(
                    product.getBoolean("isActive")
                );

            long stock =
                number(product.get("stock"));

            Object thresholdValue =
                product.get("lowStockThreshold");

            long threshold =
                thresholdValue == null
                    ? 5L
                    : number(thresholdValue);

            totalStock += stock;

            if (!active) {

                inactiveProducts++;

                continue;
            }

            activeProducts++;

            String stockStatus = "";

            if (stock == 0) {

                outOfStockProducts++;

                stockStatus = "OUT_OF_STOCK";

            } else if (stock <= threshold) {

                lowStockProducts++;

                stockStatus = "LOW_STOCK";
            }

            if (!stockStatus.isBlank()) {

                alerts.add(

                    new ReportResponse.InventoryAlert(

                        product.getId(),

                        text(product.get("name")),

                        text(product.get("category")),

                        stock,

                        threshold,

                        stockStatus
                    )
                );
            }
        }

        alerts.sort(

            Comparator.comparingLong(
                ReportResponse.InventoryAlert::stock
            )
        );

        // Customer calculations.

        long newCustomers = 0;
        long verifiedStudents = 0;

        for (DocumentSnapshot customer : customers) {

            LocalDate registeredDate =
                localDate(customer.get("createdAt"));

            if (withinRange(
                registeredDate,
                start,
                end
            )) {

                newCustomers++;

                dailyRegistrations.merge(

                    registeredDate.toString(),

                    1L,

                    Long::sum
                );
            }

            if (

                "UC_STUDENT".equals(
                    customer.getString("customerType")
                )

                &&

                "VERIFIED".equals(
                    customer.getString("verificationStatus")
                )

            ) {

                verifiedStudents++;
            }
        }

        // Student verification calculations.

        long pendingVerifications = 0;

        for (
            DocumentSnapshot verification :
            verifications
        ) {

            String status =
                text(verification.get("status"));

            verificationStatuses.merge(

                status,

                1L,

                Long::sum
            );

            if ("PENDING".equals(status)) {

                pendingVerifications++;
            }
        }

        // Build sales series.

        List<ReportResponse.SalesPoint> sales =
            dailySales.entrySet()
                .stream()
                .map(entry ->

                    new ReportResponse.SalesPoint(

                        entry.getKey(),

                        entry.getValue().revenue,

                        entry.getValue().orders,

                        entry.getValue().units
                    )
                )
                .toList();

        // Build best-selling products.

        List<ReportResponse.ProductSales> bestSellers =
            productSales.values()
                .stream()
                .sorted(

                    Comparator.comparingLong(

                        (ProductBucket product) ->
                            product.units

                    ).reversed()

                    .thenComparing(
                        product -> product.id
                    )
                )
                .limit(10)
                .map(product ->

                    new ReportResponse.ProductSales(

                        product.id,

                        product.name,

                        product.units,

                        product.revenue
                    )
                )
                .toList();

        List<ReportResponse.CustomerPoint> registrations =
            dailyRegistrations.entrySet()
                .stream()
                .map(entry ->

                    new ReportResponse.CustomerPoint(

                        entry.getKey(),

                        entry.getValue()
                    )
                )
                .toList();

        long averageOrderValue =
            revenueOrders == 0
                ? 0
                : totalRevenue / revenueOrders;

        ReportResponse.Summary summary =
            new ReportResponse.Summary(

                totalRevenue,
                merchandiseRevenue,
                deliveryRevenue,
                averageOrderValue,

                totalOrders,
                completedOrders,
                pendingOrders,
                processingOrders,
                cancelledOrders,

                productsSold,

                products.size(),
                activeProducts,
                inactiveProducts,
                lowStockProducts,
                outOfStockProducts,
                totalStock,

                customers.size(),
                newCustomers,
                verifiedStudents,
                pendingVerifications
            );

        return new ReportResponse(

            start.toString(),

            end.toString(),

            Instant.now().toString(),

            summary,

            sales,

            bestSellers,

            alerts,

            registrations,

            orderStatuses,

            paymentStatuses,

            verificationStatuses
        );
    }

    private LocalDate getCompletionDate(
        DocumentSnapshot order
    ) {

        LocalDate completedAt =
            localDate(order.get("completedAt"));

        if (completedAt != null) {

            return completedAt;
        }

        Object rawHistory =
            order.get("history");

        LocalDate latest = null;

        if (rawHistory instanceof List<?> history) {

            for (Object rawEvent : history) {

                if (!(rawEvent instanceof Map<?, ?> event)) {

                    continue;
                }

                if (!"COMPLETED".equals(
                    text(event.get("status"))
                )) {

                    continue;
                }

                LocalDate date =
                    localDate(event.get("date"));

                if (

                    date != null &&

                    (latest == null ||
                        date.isAfter(latest))

                ) {

                    latest = date;
                }
            }
        }

        return latest;
    }

    private LocalDate localDate(Object value) {

        if (value instanceof Timestamp timestamp) {

            return timestamp.toDate()
                .toInstant()
                .atZone(PH_ZONE)
                .toLocalDate();
        }

        if (value instanceof String string) {

            try {

                return Instant.parse(string)
                    .atZone(PH_ZONE)
                    .toLocalDate();

            } catch (Exception ignored) {

                try {

                    return LocalDate.parse(string);

                } catch (Exception ignoredAgain) {

                    return null;
                }
            }
        }

        return null;
    }

    private boolean withinRange(

        LocalDate date,
        LocalDate start,
        LocalDate end

    ) {

        return date != null &&

            !date.isBefore(start) &&

            !date.isAfter(end);
    }

    private long number(Object value) {

        return value instanceof Number number

            ? Math.max(0L, number.longValue())

            : 0L;
    }

    private String text(Object value) {

        return value instanceof String string

            ? string

            : "";
    }

    private void validateDates(

        LocalDate start,
        LocalDate end

    ) {

        if (start.isAfter(end)) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "Start date must not be after end date."
            );
        }

        if (end.isAfter(
            LocalDate.now(PH_ZONE)
        )) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "End date cannot be in the future."
            );
        }

        if (ChronoUnit.DAYS.between(
            start,
            end
        ) > 365) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "Report range cannot exceed 366 days."
            );
        }
    }

    private void requireAdmin(
        AuthPrincipal principal
    ) {

        if (principal == null) {

            throw new ResponseStatusException(

                HttpStatus.UNAUTHORIZED,

                "Authentication required."
            );
        }

        if (!principal.admin()) {

            throw new ResponseStatusException(

                HttpStatus.FORBIDDEN,

                "Administrator access required."
            );
        }
    }
}