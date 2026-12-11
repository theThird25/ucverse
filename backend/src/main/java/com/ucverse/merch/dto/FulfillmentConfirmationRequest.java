
package com.ucverse.merch.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record FulfillmentConfirmationRequest(

    @Pattern(regexp = "^[0-9]{6}$")
    String pickupCode,

    @Size(max = 500)
    String remarks

) {}
