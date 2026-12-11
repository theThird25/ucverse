
package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.CustomerProfileResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.CustomerService;

@RestController
@RequestMapping("/api/v1/admin/customers")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomerController {

    private final CustomerService customerService;

    public AdminCustomerController(
            CustomerService customerService
    ) {
        this.customerService = customerService;
    }

    @GetMapping
    public List<CustomerProfileResponse> getCustomers(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestParam(defaultValue = "50") int limit
    ) {

        return customerService.getCustomers(
                principal,
                limit
        );
    }

    @GetMapping("/{uid}")
    public CustomerProfileResponse getCustomer(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable String uid
    ) {

        return customerService.getCustomer(
                principal,
                uid
        );
    }
}
