
package com.ucverse.merch.security;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.google.firebase.auth.FirebaseAuth;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

        @Bean
        SecurityFilterChain securityFilterChain(
                        HttpSecurity http,
                        FirebaseAuth firebaseAuth) throws Exception {

                return http

                                .csrf(csrf -> csrf.disable())

                                .cors(Customizer.withDefaults())

                                .formLogin(form -> form.disable())

                                .httpBasic(basic -> basic.disable())

                                .logout(logout -> logout.disable())

                                .requestCache(cache -> cache.disable())

                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))

                                .authorizeHttpRequests(auth -> auth

                                                // Health monitoring

                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/actuator/health")
                                                .permitAll()

                                                .requestMatchers(HttpMethod.POST, "/api/v1/payments/paymongo/webhook").permitAll()

                                                // Public product catalogue

                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/v1/products",
                                                                "/api/v1/products/**",
                                                                "/api/v1/categories",
                                                                "/api/v1/categories/**",
                                                                "/api/v1/psgc/**")
                                                .permitAll()

                                                // Administrator endpoints

                                                .requestMatchers(
                                                                "/api/v1/admin",
                                                                "/api/v1/admin/**")
                                                .hasRole("ADMIN")

                                                // Customer profile endpoints

                                                .requestMatchers(
                                                                "/api/v1/customers",
                                                                "/api/v1/customers/**",
                                                                "/api/v1/verification",
                                                                "/api/v1/verification/**",
                                                                "/api/v1/notifications",
                                                                "/api/v1/notifications/**")
                                                .hasRole("CUSTOMER")

                                                // Shopping cart endpoints

                                                .requestMatchers(
                                                                "/api/v1/cart",
                                                                "/api/v1/cart/**")
                                                .hasRole("CUSTOMER")

                                                // Order management endpoints

                                                .requestMatchers(
                                                                "/api/v1/orders",
                                                                "/api/v1/orders/**")
                                                .hasRole("CUSTOMER")

                                                // Authentication endpoints

                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/v1/auth/me")
                                                .authenticated()

                                                // Deny routes not explicitly allowed

                                                .anyRequest()
                                                .denyAll())

                                .addFilterBefore(
                                                new FirebaseTokenFilter(firebaseAuth),
                                                UsernamePasswordAuthenticationFilter.class)

                                .exceptionHandling(errors -> errors

                                                .authenticationEntryPoint(
                                                                (request, response, exception) -> writeError(
                                                                                response,
                                                                                401,
                                                                                "UNAUTHENTICATED",
                                                                                "Sign in to continue."))

                                                .accessDeniedHandler(
                                                                (request, response, exception) -> writeError(
                                                                                response,
                                                                                403,
                                                                                "FORBIDDEN",
                                                                                "You do not have access to this resource.")))

                                .build();
        }

        @Bean
        CorsConfigurationSource corsConfigurationSource(
                        @Value("${app.cors-origins}") String[] origins) {

                CorsConfiguration config = new CorsConfiguration();

                config.setAllowedOrigins(
                                Arrays.stream(origins)
                                                .map(String::trim)
                                                .filter(origin -> !origin.isEmpty())
                                                .toList());

                config.setAllowedMethods(
                                List.of(
                                                "GET",
                                                "POST",
                                                "PUT",
                                                "PATCH",
                                                "DELETE",
                                                "OPTIONS"));

                config.setAllowedHeaders(
                                List.of(
                                                "Authorization",
                                                "Content-Type",
                                                "X-Client-Platform"));

                config.setAllowCredentials(false);

                config.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration(
                                "/api/**",
                                config);

                return source;
        }

        private static void writeError(
                        HttpServletResponse response,
                        int status,
                        String code,
                        String message) throws IOException {

                response.setStatus(status);

                response.setContentType(
                                "application/json;charset=UTF-8");

                if (status == 401) {

                        response.setHeader(
                                        "WWW-Authenticate",
                                        "Bearer");
                }

                response.getWriter().write(
                                "{\"code\":\"" + code
                                                + "\",\"message\":\""
                                                + message + "\"}");
        }
}
