package com.ucverse.merch.dto;

import java.util.List;
import java.util.Map;

public record ReportResponse(

    String startDate,
    String endDate,
    String generatedAt,

    Summary summary,

    List<SalesPoint> sales,

    List<ProductSales> bestSellingProducts,

    List<InventoryAlert> inventoryAlerts,

    List<CustomerPoint> customerRegistrations,

    Map<String, Long> orderStatuses,

    Map<String, Long> paymentStatuses,

    Map<String, Long> verificationStatuses

) {

    public record Summary(

        long totalRevenueCentavos,
        long merchandiseRevenueCentavos,
        long deliveryRevenueCentavos,
        long averageOrderValueCentavos,

        long totalOrders,
        long completedOrders,
        long pendingOrders,
        long processingOrders,
        long cancelledOrders,

        long productsSold,

        long totalProducts,
        long activeProducts,
        long inactiveProducts,
        long lowStockProducts,
        long outOfStockProducts,
        long totalStock,

        long totalCustomers,
        long newCustomers,
        long verifiedStudents,
        long pendingVerifications

    ) {}

    public record SalesPoint(

        String date,
        long revenueCentavos,
        long orders,
        long unitsSold

    ) {}

    public record ProductSales(

        String productId,
        String productName,
        long unitsSold,
        long revenueCentavos

    ) {}

    public record InventoryAlert(

        String productId,
        String productName,
        String category,
        long stock,
        long lowStockThreshold,
        String status

    ) {}

    public record CustomerPoint(

        String date,
        long registrations

    ) {}
}