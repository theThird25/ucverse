
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PickupScheduleRequest(

    @NotBlank
    @Size(max = 150)
    String campus,

    @NotBlank
    @Size(max = 250)
    String pickupLocation,

    @NotBlank
    @Size(max = 40)
    String pickupDate,

    @Size(max = 500)
    String instructions

) {}
