
package com.ucverse.merch.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record UpdateProfileRequest(

        @NotBlank
        @Size(max = 100)
        String firstName,

        @Size(max = 100)
        String middleName,

        @NotBlank
        @Size(max = 100)
        String lastName,

        @NotBlank
        @Pattern(regexp = "^\\+?[0-9\\s\\-()]{7,20}$")
        String contactNumber,

        @Size(max = 10)
        String dateOfBirth,

        @Size(max = 30)
        String gender,

        @Size(max = 100)
        String genderDescription,

        @NotNull
        @Valid
        CreateProfileRequest.LocationRequest location

) {}
