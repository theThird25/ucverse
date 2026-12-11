
package com.ucverse.merch.dto;

public record AuthUserResponse(
        String uid,
        String email,
        boolean emailVerified,
        String role
) {
}
