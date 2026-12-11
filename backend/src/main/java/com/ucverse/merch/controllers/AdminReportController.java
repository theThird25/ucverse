package com.ucverse.merch.controllers;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.ReportResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.ReportService;

@RestController
@RequestMapping("/api/v1/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReportController {

    private final ReportService service;

    public AdminReportController(
        ReportService service
    ) {

        this.service = service;
    }

    @GetMapping
    public ReportResponse getReport(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @RequestParam(required = false)
        @DateTimeFormat(
            iso = DateTimeFormat.ISO.DATE
        )
        LocalDate startDate,

        @RequestParam(required = false)
        @DateTimeFormat(
            iso = DateTimeFormat.ISO.DATE
        )
        LocalDate endDate

    ) {

        return service.getReport(

            principal,

            startDate,

            endDate
        );
    }
}