
package com.ucverse.merch.controllers;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.PickupScheduleRequest;
import com.ucverse.merch.dto.DeliveryDispatchRequest;
import com.ucverse.merch.dto.FulfillmentConfirmationRequest;
import com.ucverse.merch.dto.FulfillmentResponse;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.FulfillmentService;

@RestController
@RequestMapping(
    "/api/v1/admin/orders/{orderId}/fulfillment"
)
@PreAuthorize("hasRole('ADMIN')")
public class AdminFulfillmentController {

    private final FulfillmentService service;

    public AdminFulfillmentController(
        FulfillmentService service
    ) {

        this.service = service;
    }

    @GetMapping
    public FulfillmentResponse getFulfillment(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId

    ) {

        return service.getFulfillment(
            principal,
            orderId
        );
    }

    @PostMapping("/schedule-pickup")
    public FulfillmentResponse schedulePickup(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId,

        @Valid
        @RequestBody
        PickupScheduleRequest request

    ) {

        return service.schedulePickup(
            principal,
            orderId,
            request
        );
    }

    @PostMapping("/dispatch")
    public FulfillmentResponse dispatchDelivery(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId,

        @Valid
        @RequestBody
        DeliveryDispatchRequest request

    ) {

        return service.dispatchDelivery(
            principal,
            orderId,
            request
        );
    }

    @PostMapping("/confirm")
    public FulfillmentResponse confirmFulfillment(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId,

        @Valid
        @RequestBody
        FulfillmentConfirmationRequest request

    ) {

        return service.confirmFulfillment(
            principal,
            orderId,
            request
        );
    }

    @PostMapping("/regenerate-code")
    public FulfillmentResponse regeneratePickupCode(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId

    ) {

        return service.regeneratePickupCode(
            principal,
            orderId
        );
    }
}
