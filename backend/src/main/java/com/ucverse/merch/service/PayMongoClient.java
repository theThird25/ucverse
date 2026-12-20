package com.ucverse.merch.service;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
public class PayMongoClient {
    public enum Mode { SIMULATED, PAYMONGO_TEST }
    private final Mode mode;
    private final String key;
    private final String base;
    private final List<String> methods;
    private final JsonMapper json = JsonMapper.builder().build();
    private final HttpClient http;

    @org.springframework.beans.factory.annotation.Autowired
    public PayMongoClient(@Value("${APP_PAYMENT_MODE:SIMULATED}") Mode mode,
            @Value("${PAYMONGO_SECRET_KEY:}") String key,
            @Value("${PAYMONGO_RETURN_BASE_URL:}") String base,
            @Value("${PAYMONGO_PAYMENT_METHODS:card}") String methods,
            @Value("${PAYMONGO_WEBHOOK_ENABLED:false}") boolean webhook,
            @Value("${PAYMONGO_VERIFIED_WALLETS:}") String verifiedWallets) {
        this(mode, key, base, methods, webhook, verifiedWallets, HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
    }

    PayMongoClient(Mode mode, String key, String base, String methods, boolean webhook, String verifiedWallets, HttpClient http) {
        this.methods = List.of(methods.split(",", -1));
        var verified = Arrays.asList(verifiedWallets.split(","));
        if (!this.methods.contains("card") || new HashSet<>(this.methods).size() != this.methods.size()
                || this.methods.stream().anyMatch(m -> !m.equals("card")
                        && (!Set.of("gcash", "paymaya").contains(m) || !verified.contains(m))))
            throw new IllegalArgumentException("Use card and verified test wallets only.");
        this.http = http;
        this.mode = mode;
        this.key = key;
        this.base = base;
        if ((webhook && mode != Mode.PAYMONGO_TEST) || (mode == Mode.PAYMONGO_TEST && (!key.matches("sk_test_[A-Za-z0-9]+")
                || !base.matches("https://[A-Za-z0-9.-]+(:[0-9]+)?|http://(localhost|127[.]0[.]0[.]1)(:[0-9]+)?"))))
            throw new IllegalArgumentException("Invalid hosted test configuration. Check mode, card settings and return origin.");
    }

    public void requireEnabled() {
        if (mode != Mode.PAYMONGO_TEST) throw new ResponseStatusException(HttpStatus.CONFLICT, "Hosted checkout disabled.");
    }

    public record Session(String id, String url, String paidId, String channel) {
        public Session(String id, String url, String paidId) { this(id, url, paidId, "CARD"); }
        @Override public String toString() { return "PayMongo session [redacted]"; }
    }

    public Session fetch(String session, String reference, long amount, String attemptId) {
        return request(session, reference, amount, attemptId, false);
    }

    Session recover(String session, String reference, long amount, String attemptId) {
        if (session == null) throw invalid();
        return request(session, reference, amount, attemptId, true);
    }

    private Session request(String session, String reference, long amount, String attemptId, boolean recovering) {
        requireEnabled();
        try {
            if (session != null && !session.matches("cs_[A-Za-z0-9]+")) throw invalid();
            var request = HttpRequest.newBuilder(URI.create("https://api.paymongo.com/" +
                    (session == null ? "v2/checkout_sessions" : "v1/checkout_sessions/" + session)))
                    .timeout(Duration.ofSeconds(10)).header("Content-Type", "application/json")
                    .header("Authorization", "Basic " + Base64.getEncoder().encodeToString(
                            (key + ":").getBytes(StandardCharsets.UTF_8)));
            if (session == null) {
                var attrs = Map.of("reference_number", reference, "payment_method_types", methods,
                        "metadata", Map.of("ucverse_attempt", attemptId),
                        "success_url", base + "/account/orders", "cancel_url", base + "/account/orders",
                        "line_items", List.of(Map.of("currency", "PHP", "amount", amount,
                                "quantity", 1, "name", "UCverse merchandise")));
                request.POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("data", Map.of("attributes", attrs)))));
            }
            var response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) throw invalid();
            var data = json.readTree(response.body()).path("data");
            var metadata = data.path("attributes").path("metadata").path("ucverse_attempt");
            if ((recovering || !metadata.isMissingNode()) && !attemptId.equals(metadata.asString(""))) throw invalid();
            return parse(data, session, reference, amount, methods);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw invalid();
        } catch (Exception ex) {
            throw invalid();
        }
    }

    static Session parse(JsonNode data, String expected, String reference, long amount, List<String> allowed) {
        var a = data.path("attributes");
        String id = data.path("id").asString("");
        String url = a.path("checkout_url").asString("");
        if (!"checkout_session".equals(data.path("type").asString("")) || !id.matches("cs_[A-Za-z0-9]+") || (expected != null && !expected.equals(id))
                || !a.path("livemode").isBoolean() || a.path("livemode").asBoolean()
                || !reference.equals(a.path("reference_number").asString(""))
                || (!url.isEmpty() && !url.matches("https://checkout[.]paymongo[.]com/[A-Za-z0-9_-]+(?:#[A-Za-z0-9_=-]+)?")))
            throw invalid();
        String paid = null;
        String channel = null;
        if (expected != null && !a.path("payments").isArray()) throw invalid();
        for (var payment : a.path("payments")) {
            var p = payment.path("attributes");
            if (!p.path("livemode").isBoolean() || p.path("livemode").asBoolean()) throw invalid();
            if (!"paid".equals(p.path("status").asString(""))) continue;
            String source = p.path("source").path("type").asString("");
            if (!allowed.contains(source)) throw invalid();
            channel = switch (source) {
                case "card" -> "CARD";
                case "gcash" -> "GCASH";
                case "paymaya" -> "MAYA";
                default -> throw invalid();
            };
            if (paid != null || !"payment".equals(payment.path("type").asString(""))
                    || !"PHP".equals(p.path("currency").asString(""))
                    || !p.path("amount").isIntegralNumber() || !p.path("amount").canConvertToLong()
                    || p.path("amount").asLong() != amount) throw invalid();
            paid = payment.path("id").asString("");
            if (!paid.matches("pay_[A-Za-z0-9]+")) throw invalid();
        }
        if (url.isEmpty() && expected == null) throw invalid();
        return new Session(id, url, paid, channel);
    }

    private static ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Checkout unverified. Check payment status before retrying.");
    }
}
