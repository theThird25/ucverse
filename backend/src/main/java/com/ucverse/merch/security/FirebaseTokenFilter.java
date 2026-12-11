
package com.ucverse.merch.security;

import java.io.IOException;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication
        .UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority
        .SimpleGrantedAuthority;
import org.springframework.security.core.context
        .SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class FirebaseTokenFilter
        extends OncePerRequestFilter {

    private static final Logger log =
            LoggerFactory.getLogger(
                    FirebaseTokenFilter.class
            );

    private final FirebaseAuth firebaseAuth;

    public FirebaseTokenFilter(
            FirebaseAuth firebaseAuth
    ) {
        this.firebaseAuth = firebaseAuth;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain
    ) throws ServletException, IOException {

        String header = request.getHeader(
                HttpHeaders.AUTHORIZATION
        );

        if (header == null) {
            chain.doFilter(request, response);
            return;
        }

        if (!header.regionMatches(
                true, 0, "Bearer ", 0, 7
        )) {
            rejectRequest(response);
            return;
        }

        String idToken = header.substring(7).trim();

        if (idToken.isEmpty()) {
            rejectRequest(response);
            return;
        }

        try {

            // Validate the token and check revocation.
            FirebaseToken token =
                    firebaseAuth.verifyIdToken(
                            idToken,
                            true
                    );

            boolean admin = Boolean.TRUE.equals(
                    token.getClaims().get("admin")
            );

            AuthPrincipal principal =
                    new AuthPrincipal(
                            token.getUid(),
                            token.getEmail(),
                            token.isEmailVerified(),
                            admin
                    );

            List<SimpleGrantedAuthority> authorities =
                    List.of(
                            new SimpleGrantedAuthority(
                                    admin
                                            ? "ROLE_ADMIN"
                                            : "ROLE_CUSTOMER"
                            )
                    );

            var authentication =
                    new UsernamePasswordAuthenticationToken(
                            principal,
                            null,
                            authorities
                    );

            var context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);

        } catch (FirebaseAuthException |
                 IllegalArgumentException exception) {

            SecurityContextHolder.clearContext();

            log.debug(
                    "Firebase authentication rejected."
            );

            rejectRequest(response);
            return;
        }

        chain.doFilter(request, response);
    }

    private void rejectRequest(
            HttpServletResponse response
    ) throws IOException {

        response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED
        );

        response.setContentType(
                "application/json;charset=UTF-8"
        );

        response.setHeader(
                "WWW-Authenticate",
                "Bearer"
        );

        response.getWriter().write(
                """
                {
                  "code": "UNAUTHENTICATED",
                  "message": "Your session is invalid or expired. Please sign in again."
                }
                """
        );
    }
}
