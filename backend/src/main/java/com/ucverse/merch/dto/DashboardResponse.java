package com.ucverse.merch.dto;

import java.util.List;

public record DashboardResponse(

        long totalProducts,
        long activeProducts,
        long inactiveProducts,

        long totalOrders,
        long pendingOrders,
        long completedOrders,
        long cancelledOrders,
        long processingOrders,

        long totalCustomers,
        long verifiedStudents,
        long nonUcCustomers,
        long pickupOrders,
        long deliveryOrders,
        long pendingVerifications,

        long totalSalesCentavos,

        long lowStockProducts,
        long outOfStockProducts,

        List<RecentOrder> recentOrders,
        List<InventoryAlert> inventoryAlerts,

        String generatedAt

) {

    public record RecentOrder(

            String id,
            String reference,
            String customerName,
            String status,
            String paymentStatus,
            long totalCentavos,
            String createdAt

    ) {
    }

    public record InventoryAlert(

            String productId,
            String productName,
            long stock,
            long lowStockThreshold

    ) {
    }
}