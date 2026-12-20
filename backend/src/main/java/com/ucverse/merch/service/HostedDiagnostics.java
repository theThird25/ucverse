package com.ucverse.merch.service;

import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;

/** Only allowlisted provider identifiers enter the audit trail. Never attach the HTTP exception. */
public final class HostedDiagnostics {
    private static final Logger LOG = LoggerFactory.getLogger(HostedDiagnostics.class);
    private static final Set<String> CODES = Set.of("unauthorized", "authentication_failed", "invalid_api_key",
            "parameter_required", "parameter_invalid", "invalid_request", "invalid_request_error",
            "resource_invalid", "invalid_payment_method", "payment_method_not_allowed",
            "payment_method_not_supported", "payment_method_unavailable", "resource_not_found",
            "ErrInvalidRequestBody", "ErrParameterRequired", "ErrUnauthorized");
    private static final Set<String> FIELDS = Set.of("line_items", "amount", "quantity", "currency", "name",
            "reference_number", "metadata", "success_url", "cancel_url", "payment_method_types");
    private HostedDiagnostics() {}

    public static void record(String reference, String stage, String state, String classification,
                              boolean create, int http, boolean persisted, String code, String field) {
        String safe = reference != null && reference.matches("UC-[0-9]{6,16}-[A-Z0-9]{4,16}") ? reference : "unknown";
        LOG.info("hosted reference={} stage={} state={} classification={} createAttempted={} httpStatus={} responseReceived={} sessionPersisted={} providerCode={} field={}",
                safe, stage, state, classification, create, http, http > 0, persisted,
                CODES.contains(code) ? code : "-", FIELDS.contains(field) ? field : "-");
    }

    public static final class Failure extends ResponseStatusException {
        public final String classification;
        public final boolean rejected;
        public final int http;
        final String code;
        final String field;

        Failure(String classification, boolean rejected, int http, String code, String field) {
            super(HttpStatus.BAD_GATEWAY, "Hosted checkout could not be verified.");
            this.classification = classification;
            this.rejected = rejected;
            this.http = http;
            this.code = code;
            this.field = field;
        }

        public String customerStatus() {
            if (!rejected) return "VERIFYING";
            return switch (classification) {
                case "AUTHENTICATION", "UNSUPPORTED_METHOD", "INVALID_REQUEST" -> "CONFIGURATION";
                default -> "RETRYABLE";
            };
        }
    }

    public static Failure failure(String reason, boolean rejected, int status) {
        return new Failure(reason, rejected, status, "-", "-");
    }

    static Failure response(int status, JsonNode body) {
        var error = body.path("errors").path(0);
        String raw = error.path("code").asString("");
        String code = CODES.contains(raw) ? raw : "-";
        var source = error.path("source");
        String field = source.path("attribute").asString(source.path("pointer").asString(""));
        field = field.replaceFirst("^/data/attributes/", "").replaceFirst("\\[.*|/.*", "");
        if (!FIELDS.contains(field)) field = "-";
        boolean auth = status == 401 || (status == 403 && !code.equals("-"));
        boolean validation = (status == 400 || status == 422) && error.isObject() && !code.equals("-");
        boolean method = field.equals("payment_method_types") || code.contains("payment_method");
        boolean rejected = (auth || validation) && body.path("data").isMissingNode() && error.isObject();
        String reason = auth ? "AUTHENTICATION" : !validation ? "HTTP_UNCERTAIN"
                : method ? "UNSUPPORTED_METHOD" : "INVALID_REQUEST";
        return new Failure(reason, rejected, status, code, field);
    }
}
