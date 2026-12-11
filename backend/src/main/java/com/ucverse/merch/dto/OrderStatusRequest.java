
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.ucverse.merch.model.OrderStatus;

public record OrderStatusRequest(

    @NotNull
    OrderStatus status,

    @Size(max = 500)
    String note

) {}
