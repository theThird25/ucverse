
package com.ucverse.merch.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record CreateProfileRequest(

        @NotBlank
        @Size(max = 100)
        String firstName,

        @Size(max = 100)
        String middleName,

        @NotBlank
        @Size(max = 100)
        String lastName,

        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9_.-]{3,30}$")
        String username,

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
        LocationRequest location,

        @AssertTrue(message = "Privacy consent is required.")
        boolean privacyConsent,

        @Size(max = 50) String studentNumber

) {

    public record LocationRequest(

            @NotBlank String country,
            @NotBlank String regionCode,
            @NotBlank String regionName,

            String provinceCode,
            String provinceName,

            @NotBlank String cityCode,
            @NotBlank String cityName,

            @NotBlank String barangayCode,
            @NotBlank String barangayName,

            @NotBlank
            @Size(max = 250)
            String streetAddress,

            @NotBlank
            @Size(max = 10)
            String zipCode

    ) {}
}
