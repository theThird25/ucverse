package com.ucverse.merch.repository;

import com.google.cloud.firestore.DocumentSnapshot;
import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.DashboardService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminRulesTest {
    @Test
    void paymentRequiresIntegerCentavosAndOnlyOnlineFailuresCanRetry() {
        for (Object amount : List.of(0L, -1L, 1.5, Double.NaN)) {
            assertThrows(ResponseStatusException.class,
                    () -> PaymentRepository.payableAmount(false, "UNPAID", amount));
        }
        for (String status : List.of("FAILED", "PAID")) {
            assertThrows(ResponseStatusException.class,
                    () -> PaymentRepository.payableAmount(false, status, 100L));
        }
        assertEquals(100L, PaymentRepository.payableAmount(true, "FAILED", 100L));
        assertEquals(100L, PaymentRepository.payableAmount(false, "UNPAID", 100L));
    }

    @Test
    void sizeChangesPreserveStockAndRejectInconsistentTotals() {
        var product = mock(DocumentSnapshot.class);
        when(product.get("sizes")).thenReturn(List.of("M", "S"));
        when(product.get("stockBySize")).thenReturn(Map.of("M", 2L, "S", 0L));
        when(product.get("stock")).thenReturn(2L);
        assertEquals(Map.of("M", 2L, "L", 0L), ProductRepository.resizedStock(product, List.of("M", "L")));
        assertThrows(ResponseStatusException.class, () -> ProductRepository.resizedStock(product, List.of("S")));
        when(product.get("stock")).thenReturn(3L);
        assertThrows(ResponseStatusException.class, () -> ProductRepository.resizedStock(product, List.of("M")));
    }

    @Test
    void previousApprovalAuditIsAdminOnly() {
        var record = mock(DocumentSnapshot.class);
        when(record.exists()).thenReturn(true);
        when(record.getString("status")).thenReturn("REJECTED");
        when(record.getString("approvedBy")).thenReturn("reviewer");
        assertNull(VerificationResponse.from(record).approvedBy());
        assertEquals("reviewer", VerificationResponse.forAdmin(record).approvedBy());
    }

    @Test
    void dashboardRefreshCountsAllOrdersButOnlyCompletedSales() {
        var reports = mock(ReportRepository.class);
        var service = new DashboardService(reports);
        var admin = new AuthPrincipal("admin", "", true, true);
        assertThrows(ResponseStatusException.class,
                () -> service.getDashboard(new AuthPrincipal("customer", "", true, false)));
        verifyNoInteractions(reports);
        var customer = mock(DocumentSnapshot.class);
        when(customer.getString("customerType")).thenReturn("NON_UC");
        when(reports.getCustomers()).thenReturn(List.of(customer));
        var pickup = mock(DocumentSnapshot.class);
        when(pickup.get("fulfillmentMethod")).thenReturn("PICKUP");
        when(pickup.get("status")).thenReturn("CANCELLED");
        when(pickup.get("totalCentavos")).thenReturn(500L);
        var delivery = mock(DocumentSnapshot.class);
        when(delivery.get("fulfillmentMethod")).thenReturn("DELIVERY");
        when(delivery.get("status")).thenReturn("PENDING");
        when(delivery.get("totalCentavos")).thenReturn(12345L);
        when(reports.getOrders()).thenReturn(List.of(pickup, delivery));
        assertEquals(1, service.getDashboard(admin).pendingOrders());
        when(delivery.get("status")).thenReturn("COMPLETED");
        var result = service.getDashboard(admin);
        assertEquals(2, result.totalOrders());
        assertEquals(1, result.nonUcCustomers());
        assertEquals(1, result.pickupOrders());
        assertEquals(1, result.deliveryOrders());
        assertEquals(12345, result.totalSalesCentavos());
    }
}
