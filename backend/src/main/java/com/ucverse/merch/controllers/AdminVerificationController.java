
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.dto.VerificationReviewRequest;

import com.ucverse.merch.security.AuthPrincipal;

import com.ucverse.merch.service.VerificationService;
import com.ucverse.merch.service.StudentDocumentService.StoredDocument;

@RestController
@RequestMapping("/api/v1/admin/verifications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminVerificationController {

    private final VerificationService service;

    public AdminVerificationController(

            VerificationService service

    ) {

        this.service = service;
    }

    @GetMapping
    public List<VerificationResponse> getRequests(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.getRequests(principal);
    }

    @PatchMapping("/{id}/review")
    public VerificationResponse review(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable String id,

            @Valid
            @RequestBody
            VerificationReviewRequest request

    ) {

        return service.review(
                principal,
                id,
                request
        );
    }

    @GetMapping("/{id}/document")
    public ResponseEntity<byte[]> getDocument(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable String id

    ) {

        StoredDocument document =
                service.getDocument(
                    principal,
                    id
                );

        MediaType contentType =
                MediaType.parseMediaType(
                    document.contentType()
                );

        return ResponseEntity.ok()

                .contentType(contentType)

                .contentLength(
                    document.content().length
                )

                .cacheControl(
                    CacheControl.noStore()
                )

                .header(
                    "X-Content-Type-Options",
                    "nosniff"
                )

                .header(
                    "Content-Disposition",
                    "inline"
                )

                .body(document.content());
    }
}
