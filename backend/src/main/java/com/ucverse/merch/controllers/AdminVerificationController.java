package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.dto.VerificationReviewRequest;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.VerificationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/verifications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminVerificationController {

    private final VerificationService service;

    public AdminVerificationController(
            VerificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<VerificationResponse> getRequests(
            @AuthenticationPrincipal AuthPrincipal principal) {
        return service.getRequests(principal);
    }

    @PatchMapping("/{id}/review")
    public VerificationResponse review(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody VerificationReviewRequest request) {
        return service.review(principal, id, request);
    }
}