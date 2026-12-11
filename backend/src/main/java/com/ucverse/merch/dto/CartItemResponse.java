
package com.ucverse.merch.dto;

import java.math.BigDecimal;

public record CartItemResponse(

    String productId,

    String productName,

    String image,

    String size,

    int quantity,

    long availableStock,

    long unitPriceCentavos,

    BigDecimal unitPrice,

    long lineTotalCentavos,

    BigDecimal lineTotal,

    boolean available,

    String unavailableReason

) {}
