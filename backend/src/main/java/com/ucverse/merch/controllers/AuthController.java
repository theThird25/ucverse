
package com.ucverse.merch.controllers;

import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation
        .AuthenticationPrincipal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.AuthUserResponse;
import com.ucverse.merch.security.AuthPrincipal;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @GetMapping("/me")
    public ResponseEntity<AuthUserResponse> getCurrentUser(
            @AuthenticationPrincipal AuthPrincipal principal
    ) {

        AuthUserResponse response =
                new AuthUserResponse(
                        principal.uid(),
                        principal.email(),
                        principal.emailVerified(),
                        principal.role()
                );

        return ResponseEntity.ok(response);
    }
}
