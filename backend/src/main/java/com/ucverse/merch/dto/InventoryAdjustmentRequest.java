
package com.ucverse.merch.dto;

import jakarta.validation.constraints.*;

import com.ucverse.merch.model.InventoryOperation;

public record InventoryAdjustmentRequest(

        @NotBlank
        @Size(max = 100)
        String productId,

        @NotBlank
        @Size(max = 30)
        String size,

        @NotNull
        InventoryOperation operation,

        @NotNull
        @Min(0)
        @Max(100000)
        Long quantity,

        @NotBlank
        @Size(max = 500)
        String reason

) {}
