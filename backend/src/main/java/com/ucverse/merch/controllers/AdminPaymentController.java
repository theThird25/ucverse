
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.PaymentResponse;
import com.ucverse.merch.dto.PaymentActionRequest;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.PaymentService;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPaymentController {

    private final PaymentService service;

    public AdminPaymentController(
            PaymentService service
    ) {

        this.service = service;
    }

    @GetMapping("/payments")
    public List<PaymentResponse> getAllPayments(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.getAllPayments(
            principal
        );
    }

    @GetMapping("/orders/{orderId}/payments")
    public List<PaymentResponse> getOrderPayments(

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

    @PostMapping(
        "/orders/{orderId}/payments/confirm-cash"
    )
    public PaymentResponse confirmCash(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId,

            @Valid
            @RequestBody
            PaymentActionRequest request

    ) {

        return service.confirmCash(

            principal,

            orderId,

            request
        );
    }

    @PostMapping(
        "/orders/{orderId}/payments/refund"
    )
    public PaymentResponse refundPayment(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId,

            @Valid
            @RequestBody
            PaymentActionRequest request

    ) {

        return service.refundPayment(

            principal,

            orderId,

            request
        );
    }
}
