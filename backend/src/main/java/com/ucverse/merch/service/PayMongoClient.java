package com.ucverse.merch.service;

import java.net.URI;
import java.net.ConnectException;
import java.net.UnknownHostException;
import static com.ucverse.merch.service.HostedDiagnostics.failure;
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

    public record Session(String id, String url, String paidId, String channel, String status, int httpStatus) {
        Session(String id, String url, String paidId, String channel, String status) {
            this(id, url, paidId, channel, status, 0);
        }
        public Session(String id, String url, String paidId) { this(id, url, paidId, "CARD", paidId == null ? "PENDING" : "PAID"); }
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
        int status = 0;
        boolean sent = false;
        String stage = session == null ? "CREATE" : recovering ? "RECOVER" : "RETRIEVE";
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
            var outgoing = request.build();
            sent = true;
            var response = http.send(outgoing, HttpResponse.BodyHandlers.ofString());
            status = response.statusCode();
            var body = json.readTree(response.body());
            if (status / 100 != 2) throw HostedDiagnostics.response(status, body);
            if (body.has("errors")) throw failure("CONFLICTING_RESPONSE", false, status);
            var data = body.path("data");
            var metadata = data.path("attributes").path("metadata").path("ucverse_attempt");
            if ((recovering || !metadata.isMissingNode()) && !attemptId.equals(metadata.asString("")))
                throw failure("ATTEMPT_MISMATCH", false, status);
            var result = parse(data, session, reference, amount, methods);
            if (recovering && result.paidId() == null) validateResume(data.path("attributes"), amount);
            HostedDiagnostics.record(reference, stage, result.status(), "MAPPED", session == null, status,
                    session != null && !recovering, "-", "-");
            return new Session(result.id(), result.url(), result.paidId(), result.channel(), result.status(), status);
        } catch (Exception ex) {
            HostedDiagnostics.Failure issue;
            if (ex instanceof InterruptedException) Thread.currentThread().interrupt();
            if (ex instanceof HostedDiagnostics.Failure known) issue = known;
            else if (ex instanceof ConnectException || ex instanceof UnknownHostException || ex instanceof HttpConnectTimeoutException)
                issue = failure("CONNECTION", true, 0);
            else if (ex instanceof HttpTimeoutException) issue = failure("TIMEOUT", false, 0);
            else if (!sent) issue = failure("INVALID_REQUEST", true, 0);
            else issue = failure(status == 0 ? "TRANSPORT_UNCERTAIN" : status / 100 == 2
                    ? "INVALID_RESPONSE" : "HTTP_UNCERTAIN", false, status);
            HostedDiagnostics.record(reference, stage, issue.rejected && session == null ? "REJECTED" : "VERIFYING",
                    issue.classification, sent && session == null, status, session != null && !recovering, issue.code, issue.field);
            throw issue;
        }
    }

    private void validateResume(JsonNode attrs, long amount) {
        var lines = attrs.path("line_items");
        var line = lines.path(0);
        var types = attrs.path("payment_method_types");
        if (!"active".equals(attrs.path("status").asString("")) || attrs.path("checkout_url").asString("").isEmpty()
                || !lines.isArray() || lines.size() != 1 || !"PHP".equals(line.path("currency").asString(""))
                || !line.path("amount").isIntegralNumber() || !line.path("amount").canConvertToLong()
                || line.path("amount").asLong() != amount || !line.path("quantity").isIntegralNumber()
                || !line.path("quantity").canConvertToLong() || line.path("quantity").asLong() != 1
                || !types.isArray() || types.isEmpty()) throw invalid();
        for (var type : types) if (!methods.contains(type.asString(""))) throw invalid();
    }

    static Session parse(JsonNode data, String expected, String reference, long amount, List<String> allowed) {
        var a = data.path("attributes");
        String id = data.path("id").asString("");
        String url = a.path("checkout_url").asString("");
        if (!"checkout_session".equals(data.path("type").asString("")) || !id.matches("cs_[A-Za-z0-9]+") || (expected != null && !expected.equals(id))
                || !a.path("livemode").isBoolean() || a.path("livemode").asBoolean()
                || ((expected != null || a.has("reference_number")) && !reference.equals(a.path("reference_number").asString("")))
                || (!url.isEmpty() && !url.matches("https://checkout[.]paymongo[.]com/[A-Za-z0-9_-]+(?:#[A-Za-z0-9_=-]+)?")))
            throw invalid();
        // V2 create is a navigation receipt. It does not promise reference, metadata or payments.
        if (expected == null) {
            if (url.isEmpty()) throw invalid();
            return new Session(id, url, null, null, "PENDING");
        }
        String paid = null;
        boolean declined = false;
        boolean processing = false;
        String channel = null;
        if (!a.path("payments").isArray()) throw invalid();
        for (var payment : a.path("payments")) {
            var p = payment.path("attributes");
            if (!p.path("livemode").isBoolean() || p.path("livemode").asBoolean()) throw invalid();
            String paymentState = p.path("status").asString("");
            if ("failed".equals(paymentState)) { declined = true; continue; }
            if (!"paid".equals(paymentState)) { processing = true; continue; }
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
        String state = switch (a.path("status").asString("")) {
            case "expired" -> "EXPIRED";
            case "active" -> processing ? "VERIFYING" : declined ? "DECLINED" : "PENDING";
            default -> "VERIFYING";
        };
        return new Session(id, url, paid, channel, paid == null ? state : "PAID");
    }

    private static ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Checkout unverified. Check payment status before retrying.");
    }
}
