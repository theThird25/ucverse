package com.ucverse.merch.service;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.ucverse.merch.repository.OrderRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;

class PaymentExpirationServiceTest {
    @Test
    void malformedTimestampDoesNotBlockLaterExpiredOrders() {
        var repository = mock(OrderRepository.class);
        var service = new PaymentExpirationService(mock(Firestore.class), repository, 30, true);
        var malformed = mock(DocumentSnapshot.class);
        var due = mock(DocumentSnapshot.class);
        for (var order : List.of(malformed, due)) {
            when(order.getString("paymentMethod")).thenReturn("ONLINE_PAYMENT");
            when(order.getString("paymentStatus")).thenReturn("FAILED");
            when(order.getString("customerId")).thenReturn("customer");
        }
        when(malformed.getTimestamp("createdAt")).thenThrow(ClassCastException.class);
        when(due.getId()).thenReturn("due");
        when(due.getTimestamp("createdAt")).thenReturn(Timestamp.ofTimeSecondsAndNanos(100, 0));
        when(due.getString("paymentProcessor")).thenReturn("PAYMONGO_TEST");
        when(due.getBoolean("hostedAttemptStarted")).thenReturn(true);
        service.expirePending(List.of(malformed, due), Timestamp.ofTimeSecondsAndNanos(1900, 0));
        verify(repository).expireUnpaid("due", "customer", 30);
        verifyNoMoreInteractions(repository);
    }
}
