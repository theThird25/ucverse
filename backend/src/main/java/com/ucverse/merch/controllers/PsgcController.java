package com.ucverse.merch.controllers;

import com.ucverse.merch.service.PsgcService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/psgc")
public class PsgcController {

    private final PsgcService service;

    public PsgcController(PsgcService service) {
        this.service = service;
    }

    @GetMapping(value = "/regions", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getRegions() {
        return service.getRegions();
    }

    @GetMapping(value = "/regions/{code}/provinces", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getProvinces(@PathVariable String code) {
        return service.getProvinces(code);
    }

    @GetMapping(value = "/regions/{code}/cities-municipalities", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getRegionalCities(@PathVariable String code) {
        return service.getRegionalCities(code);
    }

    @GetMapping(value = "/provinces/{code}/cities-municipalities", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getProvincialCities(@PathVariable String code) {
        return service.getProvincialCities(code);
    }

    @GetMapping(value = "/cities-municipalities/{code}/barangays", produces = MediaType.APPLICATION_JSON_VALUE)
    public String getBarangays(@PathVariable String code) {
        return service.getBarangays(code);
    }
}