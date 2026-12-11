
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import com.ucverse.merch.model.PaymentProvider;
import com.ucverse.merch.model.PaymentOutcome;

public record SimulatePaymentRequest(

    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_-]{1,100}$")
    String requestId,

    @NotNull
    PaymentProvider provider,

    @NotNull
    PaymentOutcome outcome

) {}
