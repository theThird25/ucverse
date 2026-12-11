
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Size;

public record CartItemRequest(

    @NotBlank
    @Size(max = 100)
    String productId,

    @NotBlank
    @Size(max = 30)
    String size,

    @NotNull
    @Min(1)
    @Max(99)
    Integer quantity

) {}
