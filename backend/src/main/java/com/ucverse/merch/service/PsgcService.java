package com.ucverse.merch.service;

import java.time.Duration;
import java.util.Map;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.CreateProfileRequest;
import tools.jackson.databind.json.JsonMapper;

@Service
public class PsgcService {
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final RestClient client = RestClient.builder()
            .requestFactory(requestFactory())
            .baseUrl("https://psgc.cloud/api/v2")
            .build();

    private static org.springframework.http.client.SimpleClientHttpRequestFactory requestFactory() {
        var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(3000);
        return factory;
    }

    private record CacheEntry(String data, long expiresAt) {
    }

    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    String fetch(String path) {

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

            if (cache.size() >= 4096) cache.keySet().stream().findFirst().ifPresent(cache::remove);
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

    public String getRegions() {
        return fetch("/regions");
    }

    public String getProvinces(String code) {
        return fetch("/regions/" + validateCode(code)
                + "/provinces");
    }

    public String getRegionalCities(String code) {
        return fetch("/regions/" + validateCode(code)
                + "/cities-municipalities");
    }

    public String getProvincialCities(String code) {
        return fetch("/provinces/" + validateCode(code)
                + "/cities-municipalities");
    }

    public String getBarangays(String code) {
        return fetch("/cities-municipalities/"
                + validateCode(code) + "/barangays");
    }

    private String name(String response, String code) {
        Object parsed;
        try {
            parsed = JSON.readValue(response, Object.class);
        } catch (RuntimeException invalid) {
            throw unavailable();
        }
        if (parsed instanceof Map<?, ?> envelope) parsed = envelope.get("data");
        if (!(parsed instanceof List<?> options)) throw unavailable();
        for (var option : options) {
            if (option instanceof Map<?, ?> entry && code.equals(String.valueOf(entry.get("code")))
                    && entry.get("name") instanceof String label && !label.isBlank()) return label.trim();
        }
        throw invalidAddress();
    }

    private List<String> hierarchy(String region, String province, String city, String barangay) {
        if (blank(region) || blank(city) || blank(barangay)) throw invalidAddress();
        validateCode(region);
        validateCode(city);
        validateCode(barangay);
        if (!blank(province)) validateCode(province);
        String regionName = name(getRegions(), region);
        String provinceName = blank(province) ? "" : name(getProvinces(region), province);
        String cityName = name(blank(province) ? getRegionalCities(region) : getProvincialCities(province), city);
        return List.of(regionName, provinceName, cityName, name(getBarangays(city), barangay));
    }

    public void validateProfile(CreateProfileRequest.LocationRequest location) {
        if (!location.zipCode().matches("[0-9]{4}")) throw invalidAddress();
        var expected = hierarchy(location.regionCode(), location.provinceCode(), location.cityCode(), location.barangayCode());
        var actual = List.of(location.regionName().trim(), blank(location.provinceName()) ? "" : location.provinceName().trim(),
                location.cityName().trim(), location.barangayName().trim());
        if (!expected.equals(actual)) throw invalidAddress();
    }

    public void validateDelivery(String address, CreateOrderRequest.LocationCodes codes) {
        String[] parts = address.trim().split(", *", -1);
        int n = parts.length;
        if (n < 6 || !parts[n - 1].equalsIgnoreCase("Philippines") || !parts[n - 2].matches("[0-9]{4}")
                || parts[0].isBlank() || parts[n - 3].isBlank() || parts[n - 4].isBlank()
                || parts[n - 5].isBlank()) throw invalidAddress();
        // Manual entry clears all codes and remains usable during a PSGC outage.
        if (codes == null || (blank(codes.regionCode()) && blank(codes.provinceCode())
                && blank(codes.cityCode()) && blank(codes.barangayCode()))) return;
        var expected = hierarchy(codes.regionCode(), codes.provinceCode(), codes.cityCode(), codes.barangayCode());
        var suffix = new java.util.StringJoiner(", ");
        for (String label : expected.reversed()) if (!label.isEmpty()) suffix.add(label);
        String location = ", " + suffix + ", " + parts[n - 2] + ", Philippines";
        if (!address.endsWith(location) || address.length() == location.length()) throw invalidAddress();
    }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private static ResponseStatusException invalidAddress() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Check the address, location selections and ZIP code.");
    }

    private static ResponseStatusException unavailable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Address service is temporarily unavailable.");
    }
}
