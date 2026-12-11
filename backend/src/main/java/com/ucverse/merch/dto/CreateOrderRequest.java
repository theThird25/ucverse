
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import com.ucverse.merch.model.FulfillmentMethod;
import com.ucverse.merch.model.PaymentMethod;

public record CreateOrderRequest(

    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_-]{1,100}$")
    String checkoutId,

    @NotNull
    FulfillmentMethod fulfillmentMethod,

    @NotNull
    PaymentMethod paymentMethod,

    @NotBlank
    @Size(max = 150)
    String fullName,

    @NotBlank
    @Size(max = 30)
    String contactNumber,

    @Size(max = 500)
    String deliveryAddress,

    @Size(max = 500)
    String notes

) {}
