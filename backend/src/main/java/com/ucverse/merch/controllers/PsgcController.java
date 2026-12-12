package com.ucverse.merch.controllers;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/psgc")
public class PsgcController {

    private final RestClient client = RestClient.builder()
            .baseUrl("https://psgc.cloud/api/v2")
            .build();

    private record CacheEntry(String data, long expiresAt) {
    }

    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    private String fetch(String path) {

        CacheEntry cached = cache.get(path);

        if (cached != null &&
                cached.expiresAt() > System.currentTimeMillis()) {
            return cached.data();
        }

        try {
            String data = client.get()
                    .uri(path)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(String.class);

            if (data == null || data.isBlank()) {
                throw new IllegalStateException("Empty PSGC response");
            }

            cache.put(path, new CacheEntry(
                    data,
                    System.currentTimeMillis()
                            + Duration.ofHours(24).toMillis()));

            return data;

        } catch (Exception exception) {

            if (cached != null) {
                return cached.data();
            }

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Address service is temporarily unavailable.",
                    exception);
        }
    }

    private String validateCode(String code) {
        if (!code.matches("[0-9]{9,10}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid PSGC code.");
        }

        return code;
    }

    @GetMapping(value = "/regions", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getRegions() {
        return fetch("/regions");
    }

    @GetMapping(value = "/regions/{code}/provinces", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getProvinces(@PathVariable String code) {
        return fetch("/regions/" + validateCode(code)
                + "/provinces");
    }

    @GetMapping(value = "/regions/{code}/cities-municipalities", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getRegionalCities(@PathVariable String code) {
        return fetch("/regions/" + validateCode(code)
                + "/cities-municipalities");
    }

    @GetMapping(value = "/provinces/{code}/cities-municipalities", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getProvincialCities(@PathVariable String code) {
        return fetch("/provinces/" + validateCode(code)
                + "/cities-municipalities");
    }

    @GetMapping(value = "/cities-municipalities/{code}/barangays", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getBarangays(@PathVariable String code) {
        return fetch("/cities-municipalities/"
                + validateCode(code) + "/barangays");
    }
}