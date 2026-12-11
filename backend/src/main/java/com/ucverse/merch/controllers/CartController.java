
package com.ucverse.merch.controllers;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.CartItemRequest;
import com.ucverse.merch.dto.CartQuantityRequest;
import com.ucverse.merch.dto.CartMergeRequest;
import com.ucverse.merch.dto.CartResponse;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.CartService;

@RestController
@RequestMapping("/api/v1/cart")
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService service;

    public CartController(
            CartService service
    ) {

        this.service = service;
    }

    @GetMapping
    public CartResponse getCart(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.getCart(principal);
    }

    @PostMapping("/items")
    public CartResponse addItem(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @Valid
            @RequestBody
            CartItemRequest request

    ) {

        return service.addItem(
                principal,
                request
        );
    }

    @PatchMapping("/items")
    public CartResponse updateQuantity(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @Valid
            @RequestBody
            CartQuantityRequest request

    ) {

        return service.updateQuantity(
                principal,
                request
        );
    }

    @DeleteMapping("/items")
    public CartResponse removeItem(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @RequestParam
            String productId,

            @RequestParam
            String size

    ) {

        return service.removeItem(

                principal,

                productId,

                size
        );
    }

    @PostMapping("/merge")
    public CartResponse mergeCart(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @Valid
            @RequestBody
            CartMergeRequest request

    ) {

        return service.mergeCart(
                principal,
                request
        );
    }

    @DeleteMapping
    public CartResponse clearCart(

            @AuthenticationPrincipal
            AuthPrincipal principal

    ) {

        return service.clearCart(
                principal
        );
    }
}
