
package com.ucverse.merch.controllers;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import com.ucverse.merch.dto.FulfillmentResponse;
import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.FulfillmentService;

@RestController
@RequestMapping("/api/v1/orders/{orderId}/fulfillment")
@PreAuthorize("hasRole('CUSTOMER')")
public class FulfillmentController {

    private final FulfillmentService service;

    public FulfillmentController(
        FulfillmentService service
    ) {

        this.service = service;
    }

    @GetMapping
    public ResponseEntity<FulfillmentResponse> getFulfillment(

        @AuthenticationPrincipal
        AuthPrincipal principal,

        @PathVariable
        String orderId

    ) {

        return ResponseEntity.ok()

            .cacheControl(CacheControl.noStore())

            .body(
                service.getFulfillment(
                    principal,
                    orderId
                )
            );
    }
}
