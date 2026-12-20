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

    @Test void activeSessionRecoveryChecksOriginalOrderAndLineBeforeResuming() throws Exception {
        HttpClient http = mock(HttpClient.class);
        HttpResponse<String> response = mock();
        when(response.statusCode()).thenReturn(200);
        when(http.send(any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(response);
        var client = new PayMongoClient(PayMongoClient.Mode.PAYMONGO_TEST,
                "sk_test_" + UUID.randomUUID().toString().replace("-", ""), "http://localhost:5173", "card", false, "", http);
        var body = """
                {"data":{"id":"cs_example","type":"checkout_session","attributes":{
                "checkout_url":"https://checkout.paymongo.com/example","reference_number":"ORDER","livemode":false,
                "metadata":{"ucverse_attempt":"original"},"status":"active","payment_method_types":["card"],
                "line_items":[{"quantity":1,"currency":"PHP","amount":35000}],"payments":[]}}}
                """;
        when(response.body()).thenReturn(body);
        var active = client.recover("cs_example", "ORDER", 35000, "original");
        assertEquals("PENDING", active.status());
        assertNull(active.paidId());
        assertThrows(ResponseStatusException.class, () -> client.recover("cs_example", "ORDER", 35001, "original"));
        assertThrows(ResponseStatusException.class, () -> client.recover("cs_example", "ORDER", 35000, "different"));
        when(response.body()).thenReturn(body.replace("active", "expired"));
        assertThrows(ResponseStatusException.class, () -> client.recover("cs_example", "ORDER", 35000, "original"));
    }

    @Test void connectionFailureAndResponseTimeoutHaveDifferentRetryRules() throws Exception {
        HttpClient http = mock(HttpClient.class);
        var client = new PayMongoClient(PayMongoClient.Mode.PAYMONGO_TEST,
                "sk_test_" + UUID.randomUUID().toString().replace("-", ""), "http://localhost:5173", "card", false, "", http);
        when(http.send(any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenThrow(new java.net.ConnectException()).thenThrow(new HttpTimeoutException("mock"));
        var first = assertThrows(HostedDiagnostics.Failure.class, () -> client.fetch(null, "ORDER", 35000, "original"));
        assertTrue(first.rejected);
        assertEquals("RETRYABLE", first.customerStatus());
        var second = assertThrows(HostedDiagnostics.Failure.class, () -> client.fetch(null, "ORDER", 35000, "original"));
        assertFalse(second.rejected);
        assertEquals("TIMEOUT", second.classification);
    }

    @Test void minimalV2ReceiptCanRedirectButCannotSettle() {
        var mapper = JsonMapper.builder().build();
        var data = mapper.readTree("""
                {"type":"checkout_session","id":"cs_example","attributes":{"livemode":false,
                "checkout_url":"https://checkout.paymongo.com/example","created_at":123,"updated_at":123}}
                """);
        var methods = java.util.List.of("card");
        var receipt = PayMongoClient.parse(data, null, "UC-000003-TEST", 35000, methods);
        assertEquals("cs_example", receipt.id());
        assertNull(receipt.paidId());
        assertThrows(ResponseStatusException.class,
                () -> PayMongoClient.parse(data, "cs_example", "UC-000003-TEST", 35000, methods));
        assertNull(PayMongoClient.parse(mapper.readTree(DATA), null, "ORDER", 12000, methods).paidId());
    }

    @Test void providerErrorsAreAllowlistedAndAmbiguousResponsesStayLocked() {
        var mapper = JsonMapper.builder().build();
        var validation = mapper.readTree("""
                {"errors":[{"code":"parameter_invalid","source":{"attribute":"payment_method_types"},"detail":"private"}]}
                """);
        var problem = HostedDiagnostics.response(422, validation);
        assertTrue(problem.rejected);
        assertEquals("UNSUPPORTED_METHOD", problem.classification);
        assertEquals("payment_method_types", problem.field);
        assertEquals("AUTHENTICATION", HostedDiagnostics.response(401, validation).classification);
        assertFalse(HostedDiagnostics.response(500, validation).rejected);
        var unsafe = mapper.readTree("""
                {"errors":[{"code":"untrusted text","source":{"attribute":"private"}}]}
                """);
        var unknown = HostedDiagnostics.response(400, unsafe);
        assertFalse(unknown.rejected);
        assertEquals("-", unknown.code);
        assertEquals("-", unknown.field);
    }

    @Test void paymentDeclineAndExpiredSessionCannotSettle() {
        for (String status : java.util.List.of("active", "expired")) {
            var body = DATA.replace("\"paid\"", "\"failed\"")
                    .replace("\"payments\":", "\"status\":\"" + status + "\",\"payments\":");
            var result = PayMongoClient.parse(JsonMapper.builder().build().readTree(body),
                    "cs_example", "ORDER", 12000, java.util.List.of("card"));
            assertNull(result.paidId());
            assertEquals(status.equals("active") ? "DECLINED" : "EXPIRED", result.status());
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"12000", "PHP", "card", "ORDER", "cs_example", "checkout.paymongo.com", "pay_example", "false"})
    void rejectsChangedEvidence(String field) {
        var data = JsonMapper.builder().build().readTree(DATA.replace(field,
                field.equals("false") ? "true" : field.equals("12000") ? "12001" : "wrong"));
        assertThrows(ResponseStatusException.class, () -> PayMongoClient.parse(data, "cs_example", "ORDER", 12000, java.util.List.of("card")));
    }
}
