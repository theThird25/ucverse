package com.ucverse.merch.error;

import java.util.Map;

import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final Map<String, String> fields;

    public ApiException(HttpStatus status, String code, String message) {
        this(status, code, message, Map.of(), null);
    }

    public ApiException(HttpStatus status, String code, String message, Map<String, String> fields, Throwable cause) {
        super(message, cause);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }

    public static ApiException validation(Map<String, String> fields) {
        return new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "VALIDATION_FAILED",
                "Check the highlighted fields and try again.", fields, null);
    }

    public static ApiException profileNotFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "PROFILE_NOT_FOUND",
                "Your account has no profile yet. Complete your profile to continue.");
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }

    public Map<String, String> getFields() {
        return fields;
    }
}
