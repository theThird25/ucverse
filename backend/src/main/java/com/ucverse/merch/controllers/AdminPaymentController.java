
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

    @org.springframework.beans.factory.annotation.Autowired
    private com.ucverse.merch.service.HostedService hosted;

    @PostMapping("/orders/{orderId}/payments/reconcile")
    public com.ucverse.merch.service.HostedService.Result reconcile(
            @AuthenticationPrincipal AuthPrincipal user, @PathVariable String orderId) {
        return hosted.adminCheck(user, orderId);
    }

    public record Recovery(@jakarta.validation.constraints.NotNull
            @jakarta.validation.constraints.Pattern(regexp = "cs_[A-Za-z0-9]{1,100}") String sessionId) {}

    @PostMapping("/orders/{orderId}/payments/recover")
    public com.ucverse.merch.service.HostedService.Result recover(
            @AuthenticationPrincipal AuthPrincipal user, @PathVariable String orderId,
            @Valid @RequestBody Recovery request) {
        return hosted.adminRecover(user, orderId, request.sessionId());
    }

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

}
