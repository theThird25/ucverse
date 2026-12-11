
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PaymentActionRequest(

    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_-]{1,100}$")
    String requestId,

    @Size(max = 500)
    String remarks

) {}
