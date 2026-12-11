
package com.ucverse.merch.security;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication
        .AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context
        .SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AuthPrincipal currentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal()
                        instanceof AuthPrincipal principal)) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authentication is required."
            );
        }

        return principal;
    }

    public static String currentUserId() {

        return currentUser().uid();
    }

    public static void requireCustomer() {

        if (!currentUser().isCustomer()) {

            throw new AccessDeniedException(
                    "Customer access is required."
            );
        }
    }

    public static void requireAdmin() {

        if (!currentUser().isAdmin()) {

            throw new AccessDeniedException(
                    "Administrator access is required."
            );
        }
    }

    public static void requireVerifiedEmail() {

        if (!currentUser().emailVerified()) {

            throw new AccessDeniedException(
                    "Email verification is required."
            );
        }
    }

    public static void requireOwnership(
            String resourceOwnerId
    ) {

        if (resourceOwnerId == null ||
                !currentUserId().equals(resourceOwnerId)) {

            throw new AccessDeniedException(
                    "You do not own this resource."
            );
        }
    }
}
