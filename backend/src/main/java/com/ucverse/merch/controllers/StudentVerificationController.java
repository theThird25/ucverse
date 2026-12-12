package com.ucverse.merch.controllers;

import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.VerificationRequest;
import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.VerificationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/verification")
@PreAuthorize("hasRole('CUSTOMER')")
public class StudentVerificationController {

    private final VerificationService service;

    public StudentVerificationController(
            VerificationService service) {
        this.service = service;
    }

    @PostMapping
    public VerificationResponse submit(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody VerificationRequest request) {
        return service.submit(principal, request);
    }

    @GetMapping("/me")
    public VerificationResponse getMyVerification(
            @AuthenticationPrincipal AuthPrincipal principal) {
        return service.getMyVerification(principal);
    }

    @GetMapping("/eligibility")
    public Map<String, Boolean> getEligibility(
            @AuthenticationPrincipal AuthPrincipal principal) {
        return Map.of(
                "canDeliver",
                service.canDeliver(principal));
    }
}