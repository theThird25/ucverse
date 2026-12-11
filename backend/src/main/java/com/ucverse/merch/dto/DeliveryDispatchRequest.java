
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeliveryDispatchRequest(

    @NotBlank
    @Size(max = 150)
    String courierName,

    @Size(max = 100)
    String trackingReference,

    @NotBlank
    @Size(max = 40)
    String estimatedDeliveryDate,

    @Size(max = 500)
    String instructions

) {}
