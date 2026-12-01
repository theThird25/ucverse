package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Enter your full name.") @Size(max = 100, message = "Use 100 characters or fewer.") String name,
        @NotBlank(message = "Enter your contact number.")
        @Pattern(regexp = "^\\+?[0-9\\s\\-()]{7,20}$", message = "Use digits, spaces, hyphens or a leading +.") String contactNumber) {}
