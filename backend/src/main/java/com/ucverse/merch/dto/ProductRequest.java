
package com.ucverse.merch.dto;

import java.util.List;

import jakarta.validation.constraints.*;

public record ProductRequest(

        @NotBlank
        @Size(max = 150)
        String name,

        @NotBlank
        @Size(max = 5000)
        String description,

        @NotBlank
        @Pattern(regexp = "^[a-z0-9-]{2,50}$")
        String category,

        @NotNull
        @Min(1)
        @Max(100000000)
        Long priceCentavos,

        @NotBlank
        @Size(max = 2048)
        String image,

        @NotNull
        @Size(max = 10)
        List<@NotBlank @Size(max = 2048) String> images,

        @NotEmpty
        @Size(max = 20)
        List<@NotBlank @Size(max = 30) String> sizes,

        @NotNull
        Boolean isActive,

        @NotNull
        Boolean isFeatured

) {}
