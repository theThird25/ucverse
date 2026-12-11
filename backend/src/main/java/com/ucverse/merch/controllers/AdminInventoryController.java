
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.InventoryAdjustmentRequest;
import com.ucverse.merch.dto.InventoryResponse;
import com.ucverse.merch.dto.InventoryTransactionResponse;

import com.ucverse.merch.security.AuthPrincipal;
import com.ucverse.merch.service.InventoryService;

@RestController
@RequestMapping("/api/v1/admin/inventory")
@PreAuthorize("hasRole('ADMIN')")
public class AdminInventoryController {

    private final InventoryService inventoryService;

    public AdminInventoryController(
            InventoryService inventoryService
    ) {

        this.inventoryService = inventoryService;
    }

    @GetMapping
    public List<InventoryResponse> getInventory() {

        return inventoryService.getInventory();
    }

    @GetMapping("/{productId}")
    public InventoryResponse getProductInventory(
            @PathVariable String productId
    ) {

        return inventoryService.getProductInventory(
                productId
        );
    }

    @GetMapping("/low-stock")
    public List<InventoryResponse> getLowStock() {

        return inventoryService.getLowStock();
    }

    @PostMapping("/adjustments")
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryTransactionResponse adjustStock(

            @AuthenticationPrincipal
            AuthPrincipal principal,

            @Valid
            @RequestBody
            InventoryAdjustmentRequest request

    ) {

        return inventoryService.adjustStock(
                principal,
                request
        );
    }

    @GetMapping("/transactions")
    public List<InventoryTransactionResponse>
            getTransactions(

                    @RequestParam(required = false)
                    String productId,

                    @RequestParam(defaultValue = "50")
                    int limit

            ) {

        return inventoryService.getTransactions(
                productId,
                limit
        );
    }
}
