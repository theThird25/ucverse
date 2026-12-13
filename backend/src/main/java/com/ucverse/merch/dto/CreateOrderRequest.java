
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
    String notes,

    @Size(min = 1, max = 50)
    java.util.List<@NotNull @jakarta.validation.Valid Line> items,

    @Size(max = 128)
    String customerId,

    @jakarta.validation.Valid LocationCodes locationCodes
) {
    public record LocationCodes(
            @Pattern(regexp = "[0-9]{0,12}") String regionCode,
            @Pattern(regexp = "[0-9]{0,12}") String provinceCode,
            @Pattern(regexp = "[0-9]{0,12}") String cityCode,
            @Pattern(regexp = "[0-9]{0,12}") String barangayCode) {}

    public record Line(
            @NotBlank @Pattern(regexp = "^[a-zA-Z0-9_-]{1,100}$") String productId,
            @NotBlank @Size(max = 100) String size,
            @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(99) int quantity,
            @jakarta.validation.constraints.Positive long expectedPriceCentavos,
            @jakarta.validation.constraints.Positive long expectedStock) {}
}
