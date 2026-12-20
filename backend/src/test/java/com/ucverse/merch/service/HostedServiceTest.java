package com.ucverse.merch.service;

import com.ucverse.merch.repository.HostedRepository;
import com.ucverse.merch.repository.HostedRepository.Attempt;
import com.ucverse.merch.security.AuthPrincipal;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HostedServiceTest {
    private final HostedRepository repository = mock();
    private final PayMongoClient gateway = mock();
    private final HostedService service = new HostedService(repository, gateway);
    private final AuthPrincipal customer = new AuthPrincipal("buyer", "", true, false);

    @Test
    void resumeUsesStoredSessionAndHidesUrlAfterPayment() {
        var saved = new Attempt("ref", 50000, "cs_example", "attempt", "CHECKING");
        var result = new Attempt("ref", 50000, "cs_example", "attempt", "PAID");
        var evidence = new PayMongoClient.Session("cs_example", "redacted", "pay_example");
        when(repository.transact("order", "buyer", true, null, null)).thenReturn(saved);
        when(gateway.fetch("cs_example", "ref", 50000, "attempt")).thenReturn(evidence);
        when(repository.transact("order", "buyer", true, saved, evidence)).thenReturn(result);
        var response = service.process(customer, "order", true);
        assertEquals("PAID", response.status());
        assertNull(response.checkoutUrl());
        verify(gateway, never()).fetch(isNull(), anyString(), anyLong(), anyString());
    }

    @Test
    void rejectedReservationNeverCreatesCheckout() {
        when(repository.transact("order", "buyer", true, null, null))
                .thenThrow(new ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT));
        assertThrows(ResponseStatusException.class, () -> service.process(customer, "order", true));
        verify(gateway, never()).fetch(any(), anyString(), anyLong(), anyString());
    }

    @Test
    void lostResponseDoesNotTriggerSecondCreate() {
        var first = new Attempt("ref", 50000, null, "original", "CREATING");
        var ambiguous = new Attempt("ref", 50000, null, "original", "VERIFYING");
        when(repository.transact("order", "buyer", true, null, null)).thenReturn(first, ambiguous);
        when(gateway.fetch(null, "ref", 50000, "original")).thenThrow(
                new ResponseStatusException(org.springframework.http.HttpStatus.BAD_GATEWAY));
        assertEquals("VERIFYING", service.process(customer, "order", true).status());
        assertEquals("VERIFYING", service.process(customer, "order", true).status());
        verify(gateway, times(1)).fetch(null, "ref", 50000, "original");
    }

    @Test
    void unverifiedCustomerAndNonAdminCannotProceed() {
        var unverified = new AuthPrincipal("buyer", "", false, false);
        assertThrows(ResponseStatusException.class, () -> service.process(unverified, "order", true));
        assertThrows(ResponseStatusException.class, () -> service.adminCheck(customer, "order"));
        verifyNoInteractions(repository);
    }
}
