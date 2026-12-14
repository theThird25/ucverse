package com.ucverse.merch.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.ucverse.merch.dto.CreateOrderRequest;
import com.ucverse.merch.dto.OrderResponse;
import com.ucverse.merch.dto.OrderStatusRequest;
import com.ucverse.merch.model.FulfillmentMethod;
import com.ucverse.merch.model.OrderStatus;
import com.ucverse.merch.model.PaymentMethod;
import com.ucverse.merch.repository.OrderRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class OrderService {

    private final OrderRepository repository;
    private final PsgcService psgc;
    private final VerificationService verificationService;
    private final boolean simulationEnabled;

    public OrderService(
            OrderRepository repository,
            PsgcService psgc,
            VerificationService verificationService,
            @Value("${app.payment.simulation-enabled:false}") boolean simulationEnabled) {
        this.repository = repository;
        this.psgc = psgc;
        this.verificationService = verificationService;
        this.simulationEnabled = simulationEnabled;
    }

    public OrderResponse createOrder(
            AuthPrincipal principal,
            CreateOrderRequest request, String platform) {

        requireCustomer(principal);

        if (request.customerId() != null && !principal.uid().equals(request.customerId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Your account changed. Review your order.");
        }

        if (!principal.emailVerified()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Verify your email before placing an order.");
        }

        if (request.contactNumber() == null
                || !request.contactNumber()
                        .replaceAll("[()\\s-]", "")
                        .matches("^(\\+63|0)9[0-9]{9}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid Philippine mobile number.");
        }

        validateFulfillment(principal, request);

        if (request.paymentMethod() == PaymentMethod.ONLINE_PAYMENT
                && !simulationEnabled) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Simulated online payment is disabled.");
        }

        return repository.createOrder(
                principal,
                request, platform);
    }

    private void validateFulfillment(
            AuthPrincipal principal,
            CreateOrderRequest request) {

        if (request.fulfillmentMethod() == FulfillmentMethod.DELIVERY) {

            if (!verificationService.canDeliver(principal)) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Delivery is available only to verified UC students.");
            }

            if (request.paymentMethod() != PaymentMethod.ONLINE_PAYMENT) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Delivery requires online payment.");
            }

            if (request.deliveryAddress() == null
                    || request.deliveryAddress().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Delivery address is required.");
            }
            psgc.validateDelivery(request.deliveryAddress(), request.locationCodes());
        }
    }

    public List<OrderResponse> getCustomerOrders(
            AuthPrincipal principal) {

        requireCustomer(principal);

        return repository.getCustomerOrders(
                principal.uid());
    }

    public OrderResponse findCheckout(AuthPrincipal principal, String checkoutId) {
        requireCustomer(principal);
        validateOrderId(checkoutId);
        return repository.findCheckout(principal.uid(), checkoutId);
    }

    public OrderResponse getCustomerOrder(
            AuthPrincipal principal,
            String orderId) {

        requireCustomer(principal);
        validateOrderId(orderId);

        return repository.getCustomerOrder(
                principal.uid(),
                orderId);
    }

    public OrderResponse cancelOrder(
            AuthPrincipal principal,
            String orderId) {

        requireCustomer(principal);
        validateOrderId(orderId);

        return repository.updateStatus(
                orderId,
                new OrderStatusRequest(
                        OrderStatus.CANCELLED,
                        "Cancelled by customer."),
                principal);
    }

    public List<OrderResponse> getAllOrders(
            AuthPrincipal principal) {

        requireAdmin(principal);

        return repository.getAllOrders();
    }

    public OrderResponse getAdminOrder(
            AuthPrincipal principal,
            String orderId) {

        requireAdmin(principal);
        validateOrderId(orderId);

        return repository.getOrder(orderId);
    }

    public OrderResponse updateOrderStatus(
            AuthPrincipal principal,
            String orderId,
            OrderStatusRequest request) {

        requireAdmin(principal);
        validateOrderId(orderId);

        return repository.updateStatus(
                orderId,
                request,
                principal);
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