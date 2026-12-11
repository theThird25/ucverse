
package com.ucverse.merch.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record CartMergeRequest(

    @NotNull
    @Pattern(regexp = "^[a-zA-Z0-9_-]{1,100}$")
    String mergeId,

    @NotNull
    @Size(max = 50)
    List<@NotNull @Valid CartItemRequest> items

) {}
