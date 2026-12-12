package com.ucverse.merch.controllers;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.DashboardResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.DashboardService;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

    private final DashboardService service;

    public AdminDashboardController(
            DashboardService service) {

        this.service = service;
    }

    @GetMapping
    public DashboardResponse getDashboard(

            @AuthenticationPrincipal AuthPrincipal principal

    ) {

        return service.getDashboard(principal);
    }
}