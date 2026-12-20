package com.ucverse.merch.service;

import com.ucverse.merch.repository.HostedRepository;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class PayMongoWebhook {
    private final HostedRepository repository;
    private final HostedService service;
    private final boolean enabled;
    private final String secret;
    private final JsonMapper json = JsonMapper.builder().build();

    public PayMongoWebhook(HostedRepository repository, HostedService service,
            @Value("${PAYMONGO_WEBHOOK_ENABLED:false}") boolean enabled,
            @Value("${PAYMONGO_WEBHOOK_SECRET:}") String secret) {
        if (enabled && (secret.isBlank() || secret.startsWith("sk_")))
            throw new IllegalArgumentException("Separate webhook secret required.");
        this.repository = repository;
        this.service = service;
        this.enabled = enabled;
        this.secret = secret;
    }

    public void accept(String signature, byte[] body) {
        if (!enabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (body.length > 262144 || !valid(signature, body, secret, Instant.now().getEpochSecond()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        String id;
        String session;
        String reference;
        try {
            var event = json.readTree(body).path("data");
            var attributes = event.path("attributes");
            var resource = attributes.path("data");
            id = event.path("id").asString("");
            reference = resource.path("attributes").path("reference_number").asString("");
            session = resource.path("id").asString("");
            if (!id.matches("evt_[A-Za-z0-9]+") || !session.matches("cs_[A-Za-z0-9]+")
                    || !"checkout_session.payment.paid".equals(attributes.path("type").asString(""))
                    || !attributes.path("livemode").isBoolean() || attributes.path("livemode").asBoolean()
                    || !resource.path("attributes").path("livemode").isBoolean()
                    || resource.path("attributes").path("livemode").asBoolean())
                throw new IllegalArgumentException();
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        var target = repository.eventTarget(id, session, reference);
        if (target == null) return;
        var status = service.recover(target.uid(), target.orderId(), session).status();
        if (!Set.of("PAID", "REVIEW").contains(status)) throw new ResponseStatusException(HttpStatus.CONFLICT);
        repository.acknowledge(id);
    }

    static boolean valid(String header, byte[] body, String secret, long now) {
        try {
            Map<String,String> fields = new HashMap<>();
            for (String part : header.split(",")) {
                String[] pair = part.trim().split("=", 2);
                if (pair.length != 2 || fields.put(pair[0], pair[1]) != null) return false;
            }
            String timestamp = fields.getOrDefault("t", "");
            String test = fields.getOrDefault("te", "");
            if (!timestamp.matches("[0-9]{10}") || Math.abs(Long.parseLong(timestamp) - now) > 300
                    || !test.matches("[a-fA-F0-9]{64}") || !fields.getOrDefault("li", "").isEmpty()) return false;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            mac.update((timestamp + ".").getBytes(StandardCharsets.US_ASCII));
            return MessageDigest.isEqual(mac.doFinal(body), HexFormat.of().parseHex(test));
        } catch (GeneralSecurityException | IllegalArgumentException ex) {
            return false;
        }
    }
}
