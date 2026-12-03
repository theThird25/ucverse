package com.ucverse.merch.dto;

import com.ucverse.merch.model.Customer;
import com.ucverse.merch.model.CustomerType;
import com.ucverse.merch.model.VerificationStatus;

public record CustomerDto(
        String id,
        String email,
        String name,
        String contactNumber,
        CustomerType customerType,
        VerificationStatus verificationStatus,
        String studentIdNumber,
        Boolean emailVerified,
        long orderCount,
        String createdAt) {

    public static CustomerDto from(
            Customer c,
            boolean emailVerified) {

        return new CustomerDto(
                c.id(),
                c.email(),
                c.name(),
                c.contactNumber(),
                c.type(),
                c.verificationStatus(),
                c.studentIdNumber(),
                emailVerified,
                c.orderCount(),
                c.createdAt() == null
                        ? null
                        : c.createdAt().toString()
        );
    }
}