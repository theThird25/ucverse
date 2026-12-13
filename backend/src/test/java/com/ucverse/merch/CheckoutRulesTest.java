package com.ucverse.merch;

import com.google.cloud.Timestamp;
import com.ucverse.merch.service.OrderLifecycle;
import com.ucverse.merch.service.PaymentExpirationService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;

class CheckoutRulesTest {
    @Test
    void legacyDemoProfileRemainsPickupOnlyWithoutBackfill() {
        var document = org.mockito.Mockito.mock(com.google.cloud.firestore.DocumentSnapshot.class);
        org.mockito.Mockito.when(document.getString("verificationStatus")).thenReturn("UNVERIFIED");
        var profile = com.ucverse.merch.dto.CustomerProfileResponse.from(document, true);
        assertEquals("NOT_REQUESTED", profile.verificationStatus());
        assertEquals("NON_UC", profile.customerType());
    }

    @Test
    void expiresExactlyAtThirtyMinutes() {
        var created = Timestamp.ofTimeSecondsAndNanos(100, 500);
        assertFalse(PaymentExpirationService.expired(created, Timestamp.ofTimeSecondsAndNanos(1900, 499), 30));
        assertTrue(PaymentExpirationService.expired(created, Timestamp.ofTimeSecondsAndNanos(1900, 500), 30));
        assertTrue(PaymentExpirationService.expired(created, Timestamp.ofTimeSecondsAndNanos(1901, 0), 30));
        assertTrue(PaymentExpirationService.expired(null, created, 30));
    }

    @Test
    void cancellationRequiresUnpaidEarlyOrder() {
        assertTrue(OrderLifecycle.canCancel("PENDING", "FAILED"));
        assertTrue(OrderLifecycle.canCancel("CONFIRMED", "UNPAID"));
        assertFalse(OrderLifecycle.canCancel("PENDING", "PAID"));
        for (String status : new String[]{"PREPARING", "SHIPPED", "READY_FOR_PICKUP", "CANCELLED", "COMPLETED"}) {
            assertFalse(OrderLifecycle.canCancel(status, "UNPAID"));
        }
    }

    @Test
    void paymentAndFulfillmentGates() {
        assertThrows(ResponseStatusException.class, () -> OrderLifecycle.validateTransition(
            "PENDING", "CONFIRMED", "DELIVERY", "FAILED", "ONLINE_PAYMENT"));
        assertThrows(ResponseStatusException.class, () -> OrderLifecycle.validateTransition(
            "READY_FOR_PICKUP", "COMPLETED", "PICKUP", "UNPAID", "CASH_ON_PICKUP"));
        assertThrows(ResponseStatusException.class, () -> OrderLifecycle.validateTransition(
            "PREPARING", "SHIPPED", "PICKUP", "PAID", "ONLINE_PAYMENT"));
        OrderLifecycle.validateTransition("READY_FOR_PICKUP", "COMPLETED", "PICKUP", "PAID", "CASH_ON_PICKUP");
        OrderLifecycle.validateTransition("PREPARING", "SHIPPED", "DELIVERY", "PAID", "ONLINE_PAYMENT");
    }
}
