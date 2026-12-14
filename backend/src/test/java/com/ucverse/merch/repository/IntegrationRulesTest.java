package com.ucverse.merch.repository;

import com.google.cloud.firestore.DocumentSnapshot;
import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.CreateOrderRequest.Line;
import com.ucverse.merch.model.FulfillmentMethod;
import com.ucverse.merch.model.PaymentMethod;
import com.ucverse.merch.service.OrderLifecycle;
import com.ucverse.merch.service.PsgcService;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class IntegrationRulesTest {
    private CreateOrderRequest checkout(List<Line> lines, String notes) {
        return new CreateOrderRequest("attempt", FulfillmentMethod.PICKUP, PaymentMethod.CASH_ON_PICKUP,
                "Customer", "09170000000", null, notes, lines, "customer", null);
    }

    @Test
    void checkoutReplayAcceptsReorderingButRejectsChangedInputs() {
        var lines = List.of(new Line("shirt", "S", 1, 12000L, 5L), new Line("cap", "M", 2, 500L, 3L));
        var saved = mock(DocumentSnapshot.class);
        String fingerprint = OrderRepository.checkoutFingerprint(checkout(lines, ""));
        when(saved.getString("orderId")).thenReturn("order");
        when(saved.getString("fingerprint")).thenReturn(fingerprint);
        assertEquals("order", OrderRepository.replayCheckout(saved,
                OrderRepository.checkoutFingerprint(checkout(lines.reversed(), ""))));
        for (var changed : List.of(checkout(lines, "changed"), checkout(lines.subList(0, 1), ""))) {
            assertThrows(ResponseStatusException.class, () -> OrderRepository.replayCheckout(saved,
                    OrderRepository.checkoutFingerprint(changed)));
        }
        when(saved.getString("fingerprint")).thenReturn(null);
        assertThrows(ResponseStatusException.class, () -> OrderRepository.replayCheckout(saved, fingerprint));
    }

    @Test
    void paymentReplayCannotChangeOutcomeOrOrder() {
        var saved = mock(DocumentSnapshot.class);
        when(saved.getString("fingerprint")).thenReturn("order|PAYMENT|GCASH|true");
        when(saved.getString("paymentId")).thenReturn("payment");
        assertEquals("payment", PaymentRepository.existingPaymentId(saved, "order|PAYMENT|GCASH|true"));
        for (String changed : List.of("other|PAYMENT|GCASH|true", "order|PAYMENT|GCASH|false")) {
            assertThrows(ResponseStatusException.class, () -> PaymentRepository.existingPaymentId(saved, changed));
        }
    }

    @Test
    void malformedStockCannotBeRoundedOrRestoredToAnUnknownSize() {
        var product = mock(DocumentSnapshot.class);
        when(product.get("sizes")).thenReturn(List.of("M"));
        when(product.get("stock")).thenReturn(2L);
        for (var invalid : List.of(Map.of("M", 2.5), Map.of("S", 2L), Map.of("M", -2L))) {
            when(product.get("stockBySize")).thenReturn(invalid);
            assertThrows(ResponseStatusException.class, () -> ProductStock.read(product));
        }
    }

    @Test
    void duplicateAndInvalidFulfillmentTransitionsConflict() {
        assertThrows(ResponseStatusException.class, () -> OrderLifecycle.validateTransition(
                "CANCELLED", "CANCELLED", "PICKUP", "UNPAID", "CASH_ON_PICKUP"));
        assertThrows(ResponseStatusException.class, () -> OrderLifecycle.validateTransition(
                "PENDING", "CONFIRMED", "DELIVERY", "UNPAID", "CASH_ON_PICKUP"));
    }

    @Test
    void orderHistoryShowsRoleWithoutExposingPrivateActorIdentifiers() {
        var order = mock(DocumentSnapshot.class);
        when(order.get("history")).thenReturn(List.of(
                Map.of("status", "PENDING"),
                Map.of("status", "CONFIRMED", "actor", "Administrator", "performedBy", "private-uid")));
        var history = com.ucverse.merch.dto.OrderResponse.from(order).history();
        assertEquals("", history.getFirst().actor());
        assertEquals("Administrator", history.getLast().actor());
        assertFalse(history.toString().contains("private-uid"));
    }

    @Test
    void addressHierarchyAndManualFallbackAreIsolatedFromNetwork() {
        var psgc = mock(PsgcService.class, CALLS_REAL_METHODS);
        doReturn("[{\"code\":\"1000000000\",\"name\":\"Region\"}]").when(psgc).getRegions();
        doReturn("[{\"code\":\"1000100000\",\"name\":\"City\"}]").when(psgc).getRegionalCities("1000000000");
        doReturn("[{\"code\":\"1000100001\",\"name\":\"Barangay\"}]").when(psgc).getBarangays("1000100000");
        var address = "Street, Barangay, City, Region, 6000, Philippines";
        psgc.validateDelivery(address, null);
        psgc.validateDelivery(address, new CreateOrderRequest.LocationCodes("1000000000", "", "1000100000", "1000100001"));
        assertThrows(ResponseStatusException.class, () -> psgc.validateDelivery(address,
                new CreateOrderRequest.LocationCodes("1000000000", "", "1000100000", "1000100002")));
        assertThrows(ResponseStatusException.class, () -> psgc.validateDelivery("incomplete", null));
    }
}
