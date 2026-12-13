
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.OrderResponse;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.OrderService;

@RestController
@RequestMapping("/api/v1/orders")
@PreAuthorize("hasRole('CUSTOMER')")
public class OrderController {

    private final OrderService service;

    public OrderController(
            OrderService service
    ) {

        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @Valid
            @RequestBody
            CreateOrderRequest request,

            @RequestHeader(value = "X-Client-Platform", defaultValue = "UNKNOWN") String platform

    ) {

        return service.createOrder(
            principal,
            request, platform
        );
    }

    @GetMapping
    public List<OrderResponse> getOrders(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.getCustomerOrders(
            principal
        );
    }

    @GetMapping("/checkout/{checkoutId}")
    public OrderResponse findCheckout(@AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable String checkoutId) {
        return service.findCheckout(principal, checkoutId);
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrder(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId

    ) {

        return service.getCustomerOrder(

            principal,

            orderId
        );
    }

    @PatchMapping("/{orderId}/cancel")
    public OrderResponse cancelOrder(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId

    ) {

        return service.cancelOrder(

            principal,

            orderId
        );
    }
}
