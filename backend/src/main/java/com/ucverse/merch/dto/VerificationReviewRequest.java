
package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.ucverse.merch.model.StudentVerificationStatus;

public record VerificationReviewRequest(

    @NotNull(message = "Verification status is required.")
    StudentVerificationStatus status,

    @Size(
        max = 1000,
        message = "Remarks must not exceed 1000 characters."
    )
    String remarks,

    Boolean revoke

) {

    public StudentVerificationStatus getStatus() {
        return status;
    }

    public String getRemarks() {
        return remarks;
    }
}
