package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VerificationRequestBody(
        @NotBlank(message = "Enter your student ID number.") @Size(max = 30, message = "Use 30 characters or fewer.") String studentIdNumber) {}