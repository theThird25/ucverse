package com.ucverse.merch.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.ucverse.merch.dto.PaymentActionRequest;
import com.ucverse.merch.dto.PaymentResponse;
import com.ucverse.merch.dto.SimulatePaymentRequest;
import com.ucverse.merch.model.PaymentProvider;
import com.ucverse.merch.repository.PaymentRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class PaymentService {

    private final PaymentRepository repository;
    private final boolean simulationEnabled;

    public PaymentService(
            PaymentRepository repository,
            @Value("${app.payment.simulation-enabled:false}") boolean simulationEnabled) {
        this.repository = repository;
        this.simulationEnabled = simulationEnabled;
    }

    public PaymentResponse simulatePayment(
            AuthPrincipal principal,
            String orderId,
            SimulatePaymentRequest request) {

        requireCustomer(principal);
        requireSimulation();
        validateOrderId(orderId);

        if (!principal.emailVerified()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Email verification required.");
        }

        if (request.provider() != PaymentProvider.GCASH
                && request.provider() != PaymentProvider.MAYA
                && request.provider() != PaymentProvider.CARD) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select GCash, Maya or Card.");
        }

        return repository.simulatePayment(
                principal,
                orderId,
                request);
    }

    public PaymentResponse confirmCash(
            AuthPrincipal principal,
            String orderId,
            PaymentActionRequest request) {

        requireAdmin(principal);
        validateOrderId(orderId);

        return repository.confirmCash(
                principal,
                orderId,
                request);
    }

    public PaymentResponse refundPayment(
            AuthPrincipal principal,
            String orderId,
            PaymentActionRequest request) {

        requireAdmin(principal);

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Refunds are outside the scope of UCverse.");
    }

    public List<PaymentResponse> getOrderPayments(
            AuthPrincipal principal,
            String orderId) {

        if (principal == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required.");
        }

        validateOrderId(orderId);

        return repository.getOrderPayments(
                principal,
                orderId);
    }

    public List<PaymentResponse> getAllPayments(
            AuthPrincipal principal) {

        requireAdmin(principal);

        return repository.getAllPayments();
    }

    private void requireSimulation() {

        if (!simulationEnabled) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Payment simulation is disabled.");
        }
    }

    private void requireCustomer(
            AuthPrincipal principal) {

        if (principal == null || principal.admin()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Customer access required.");
        }
    }

    private void requireAdmin(
            AuthPrincipal principal) {

        if (principal == null || !principal.admin()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Administrator access required.");
        }
    }

    private void validateOrderId(String id) {

        if (id == null
                || !id.matches("^[a-zA-Z0-9_-]{1,100}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order ID.");
        }
    }
}