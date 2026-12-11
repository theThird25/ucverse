
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.OrderResponse;
import com.ucverse.merch.dto.OrderStatusRequest;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.OrderService;

@RestController
@RequestMapping("/api/v1/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService service;

    public AdminOrderController(
            OrderService service
    ) {

        this.service = service;
    }

    @GetMapping
    public List<OrderResponse> getOrders(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.getAllOrders(principal);
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrder(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId

    ) {

        return service.getAdminOrder(

            principal,

            orderId
        );
    }

    @PatchMapping("/{orderId}/status")
    public OrderResponse updateStatus(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @PathVariable
            String orderId,

            @Valid
            @RequestBody
            OrderStatusRequest request

    ) {

        return service.updateOrderStatus(

            principal,

            orderId,

            request
        );
    }
}
