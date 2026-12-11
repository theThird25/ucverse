
package com.ucverse.merch.security;

public record AuthPrincipal(
        String uid,
        String email,
        boolean emailVerified,
        boolean admin
) {

    public String role() {
        return admin ? "ADMIN" : "CUSTOMER";
    }

    public boolean isCustomer() {
        return !admin;
    }

    public boolean isAdmin() {
        return admin;
    }
}
