package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.PaymentResponse;
import com.ucverse.merch.dto.SimulatePaymentRequest;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.HostedService;
import com.ucverse.merch.service.PaymentService;

@RestController
@RequestMapping("/api/v1/orders/{orderId}/payments")
@PreAuthorize("hasRole('CUSTOMER')")
public class PaymentController {

    private final PaymentService service;
    private final HostedService hosted;

    public PaymentController(PaymentService service, HostedService hosted) {
        this.service = service;
        this.hosted = hosted;
    }

    @PostMapping("/hosted")
    public HostedService.Result checkout(
            @AuthenticationPrincipal AuthPrincipal user, @PathVariable String orderId) {
        return hosted.process(user, orderId, true);
    }

    @PostMapping("/reconcile")
    public HostedService.Result reconcile(
            @AuthenticationPrincipal AuthPrincipal user, @PathVariable String orderId) {
        return hosted.process(user, orderId, false);
    }

    @GetMapping
    public List<PaymentResponse> getPayments(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId

    ) {

        return service.getOrderPayments(

            principal,

            orderId
        );
    }

    @PostMapping("/simulate")
    public PaymentResponse simulatePayment(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId,

            @Valid
            @RequestBody
            SimulatePaymentRequest request

    ) {

        return service.simulatePayment(

            principal,

            orderId,

            request
        );
    }
}
