
package com.ucverse.merch.controllers;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.*;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.CustomerService;

@RestController
@RequestMapping("/api/v1/customers")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(
            CustomerService customerService
    ) {
        this.customerService = customerService;
    }

    @PutMapping("/me")
    public CustomerProfileResponse createProfile(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody CreateProfileRequest request
    ) {

        return customerService.createProfile(
                principal,
                request
        );
    }

    @GetMapping("/me")
    public CustomerProfileResponse getProfile(
            @AuthenticationPrincipal AuthPrincipal principal
    ) {

        return customerService.getProfile(principal);
    }

    @PatchMapping("/me")
    public CustomerProfileResponse updateProfile(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {

        return customerService.updateProfile(
                principal,
                request
        );
    }
}
