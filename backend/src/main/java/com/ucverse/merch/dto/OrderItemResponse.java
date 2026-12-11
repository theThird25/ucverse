
package com.ucverse.merch.dto;

import java.math.BigDecimal;

public record OrderItemResponse(

    String productId,

    String productName,

    String image,

    String size,

    int quantity,

    long unitPriceCentavos,

    BigDecimal unitPrice,

    long lineTotalCentavos,

    BigDecimal lineTotal

) {}
