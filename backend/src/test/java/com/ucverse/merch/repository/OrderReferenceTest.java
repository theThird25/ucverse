package com.ucverse.merch.repository;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class OrderReferenceTest {
    @Test void preservesFormatAndSkipsHistoricalReference() throws Exception {
        String first = OrderRepository.uniqueReference(123, "k7q2abc", key -> false);
        assertEquals("UC-000123-K7Q2", first);
        String retry = OrderRepository.uniqueReference(123, "k7q2abc", first::equals);
        assertNotEquals(first, retry);
        assertTrue(retry.matches("UC-000123-[A-Z0-9]{4}"));
    }

    @Test void failsClosedOnBadCounterOrRepeatedCollision() {
        assertThrows(IllegalStateException.class, () -> OrderRepository.uniqueReference(0, "abcd", key -> false));
        assertThrows(IllegalStateException.class, () -> OrderRepository.uniqueReference(1, "abcd", key -> true));
    }
}
