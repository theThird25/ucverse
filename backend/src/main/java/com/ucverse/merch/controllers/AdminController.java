
package com.ucverse.merch.controllers;

import java.util.Map;

import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation
        .AuthenticationPrincipal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.security.AuthPrincipal;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testAdminAccess(
            @AuthenticationPrincipal AuthPrincipal principal
    ) {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Administrator access granted.",

                        "uid",
                        principal.uid(),

                        "role",
                        principal.role(),

                        "emailVerified",
                        principal.emailVerified()
                )
        );
    }
}
