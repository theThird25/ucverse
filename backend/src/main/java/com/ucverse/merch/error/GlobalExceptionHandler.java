package com.ucverse.merch.error;

import java.util.LinkedHashMap;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<ErrorBody> handleStatus(ResponseStatusException e) {
        var status = e.getStatusCode();
        String message = e.getReason();
        if (status.is5xxServerError()) {
            log.error("Request failed with HTTP {}", status.value());
            message = "The service is temporarily unavailable. Please try again.";
        } else if (message == null || message.isBlank()) {
            message = "The request could not be completed.";
        }
        return ResponseEntity.status(status).body(new ErrorBody("HTTP_" + status.value(), message, Map.of()));
    }

    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorBody> handleApi(ApiException e) {
        if (e.getStatus().is5xxServerError()) {
            log.error("Request failed with code {}", e.getCode());
            return ResponseEntity.status(e.getStatus()).body(new ErrorBody(e.getCode(),
                    "The service is temporarily unavailable. Please try again.", Map.of()));
        }
        return ResponseEntity.status(e.getStatus()).body(new ErrorBody(e.getCode(), e.getMessage(), e.getFields()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorBody> handleValidation(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(fe -> fields.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(
                new ErrorBody("VALIDATION_FAILED", "Check the highlighted fields and try again.", fields));
    }

    @ExceptionHandler({org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class,
            org.springframework.web.bind.MissingServletRequestParameterException.class})
    ResponseEntity<ErrorBody> handleParameter(Exception e) {
        return ResponseEntity.badRequest().body(
                new ErrorBody("INVALID_PARAMETER", "Check the request parameters.", Map.of()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ErrorBody> handleUnreadable(HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest().body(
                new ErrorBody("BAD_REQUEST_BODY", "The request body is missing or not valid JSON.", Map.of()));
    }
}