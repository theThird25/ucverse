package com.ucverse.merch.security;

public record AuthPrincipal(String uid, String email, boolean emailVerified, boolean admin) {

}
