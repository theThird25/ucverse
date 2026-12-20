package com.ucverse.merch.service;

import java.net.http.*;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PayMongoClientTest {
    private static final String DATA = """
        {"type":"checkout_session","id":"cs_example","attributes":{"livemode":false,"reference_number":"ORDER",
        "checkout_url":"https://checkout.paymongo.com/example","payments":[
        {"type":"payment","id":"pay_example","attributes":{"status":"paid","amount":12000,"currency":"PHP",
        "source":{"type":"card"},"livemode":false}}]}}
        """;

    @Test
    void createAndRetrieveUsingMockTransport() throws Exception {
        HttpClient http = mock(HttpClient.class);
        HttpResponse<String> response = mock();
        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("{\"data\":" + DATA + "}");
        when(http.send(any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(response);
        var client = new PayMongoClient(PayMongoClient.Mode.PAYMONGO_TEST,
                "sk_test_" + UUID.randomUUID().toString().replace("-", ""), "http://localhost:5173", "card", false, "", http);
        assertEquals("cs_example", client.fetch(null, "ORDER", 12000, "attempt").id());
        assertEquals("pay_example", client.fetch("cs_example", "ORDER", 12000, "attempt").paidId());
        when(response.statusCode()).thenReturn(503);
        assertThrows(ResponseStatusException.class, () -> client.fetch(null, "ORDER", 12000, "attempt"));
    }

    @Test
    void testSignatureCoversTimestampAndExactBytes() throws Exception {
        var secret = UUID.randomUUID().toString();
        var mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
        var bytes = java.nio.charset.StandardCharsets.UTF_8;
        String signature = "t=1700000000,te=" + java.util.HexFormat.of().formatHex(
                mac.doFinal("1700000000.{}".getBytes(bytes))) + ",li=";
        assertTrue(PayMongoWebhook.valid(signature, "{}".getBytes(bytes), secret, 1700000000));
        assertFalse(PayMongoWebhook.valid(signature, "{ }".getBytes(bytes), secret, 1700000000));
        assertFalse(PayMongoWebhook.valid(signature, "{}".getBytes(bytes), secret, 1700000301));
        assertFalse(PayMongoWebhook.valid(signature + "live", "{}".getBytes(bytes), secret, 1700000000));
    }

    @Test
    void recoveryRequiresOriginalMetadataAndExactAmount() throws Exception {
        HttpClient http = mock(HttpClient.class);
        HttpResponse<String> response = mock();
        when(response.statusCode()).thenReturn(200);
        when(http.send(any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(response);
        var client = new PayMongoClient(PayMongoClient.Mode.PAYMONGO_TEST,
                "sk_test_" + UUID.randomUUID().toString().replace("-", ""), "http://localhost:5173", "card", false, "", http);
        var body = "{\"data\":" + DATA.replace("\"reference_number\"",
                "\"metadata\":{\"ucverse_attempt\":\"original\"},\"reference_number\"") + "}";
        when(response.body()).thenReturn(body);
        assertThrows(ResponseStatusException.class, () -> client.recover("cs_example", "ORDER", 12000, "other"));
        assertThrows(ResponseStatusException.class, () -> client.recover("cs_example", "ORDER", 12001, "original"));
        assertEquals("pay_example", client.recover("cs_example", "ORDER", 12000, "original").paidId());
    }

    @Test
    void walletsNeedExplicitVerificationAndQrIsExcluded() {
        for (var method : java.util.List.of("gcash", "paymaya", "qrph")) {
            assertThrows(IllegalArgumentException.class, () -> new PayMongoClient(PayMongoClient.Mode.SIMULATED,
                    "", "", "card," + method, false, "qrph", mock(HttpClient.class)));
        }
        var wallet = JsonMapper.builder().build().readTree(DATA.replace("card", "paymaya"));
        assertEquals("MAYA", PayMongoClient.parse(wallet, "cs_example", "ORDER", 12000,
                java.util.List.of("card", "paymaya")).channel());
    }

    @ParameterizedTest
    @ValueSource(strings = {"12000", "PHP", "card", "ORDER", "cs_example", "checkout.paymongo.com", "pay_example", "false"})
    void rejectsChangedEvidence(String field) {
        var data = JsonMapper.builder().build().readTree(DATA.replace(field,
                field.equals("false") ? "true" : field.equals("12000") ? "12001" : "wrong"));
        assertThrows(ResponseStatusException.class, () -> PayMongoClient.parse(data, "cs_example", "ORDER", 12000, java.util.List.of("card")));
    }
}
