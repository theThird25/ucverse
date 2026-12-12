package com.ucverse.merch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VerificationRequest(

        @NotBlank(message = "Student number is required.") @Size(max = 50) String studentNumber,

        @Size(max = 150) String programme,

        @Size(max = 100) String campus

) {

    public String getStudentNumber() {
        return studentNumber;
    }

    public String getProgramme() {
        return programme;
    }

    public String getCampus() {
        return campus;
    }
}