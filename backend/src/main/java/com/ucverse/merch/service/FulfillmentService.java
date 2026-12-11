
package com.ucverse.merch.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.ucverse.merch.dto.PickupScheduleRequest;
import com.ucverse.merch.dto.DeliveryDispatchRequest;
import com.ucverse.merch.dto.FulfillmentConfirmationRequest;
import com.ucverse.merch.dto.FulfillmentResponse;

import com.ucverse.merch.repository.FulfillmentRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class FulfillmentService {

    private final FulfillmentRepository repository;

    private static final ZoneId PHILIPPINE_ZONE =
        ZoneId.of("Asia/Manila");

    public FulfillmentService(
        FulfillmentRepository repository
    ) {

        this.repository = repository;
    }

    public FulfillmentResponse getFulfillment(

        AuthPrincipal principal,
        String orderId

    ) {

        requireAuthentication(principal);

        validateOrderId(orderId);

        return repository.getFulfillment(
            principal,
            orderId
        );
    }

    public FulfillmentResponse schedulePickup(

        AuthPrincipal principal,
        String orderId,
        PickupScheduleRequest request

    ) {

        requireAdmin(principal);

        validateOrderId(orderId);

        validateDate(request.pickupDate());

        return repository.schedulePickup(
            principal,
            orderId,
            request
        );
    }

    public FulfillmentResponse dispatchDelivery(

        AuthPrincipal principal,
        String orderId,
        DeliveryDispatchRequest request

    ) {

        requireAdmin(principal);

        validateOrderId(orderId);

        validateDate(
            request.estimatedDeliveryDate()
        );

        return repository.dispatchDelivery(
            principal,
            orderId,
            request
        );
    }

    public FulfillmentResponse confirmFulfillment(

        AuthPrincipal principal,
        String orderId,
        FulfillmentConfirmationRequest request

    ) {

        requireAdmin(principal);

        validateOrderId(orderId);

        return repository.confirmFulfillment(
            principal,
            orderId,
            request
        );
    }

    public FulfillmentResponse regeneratePickupCode(

        AuthPrincipal principal,
        String orderId

    ) {

        requireAdmin(principal);

        validateOrderId(orderId);

        return repository.regeneratePickupCode(
            principal,
            orderId
        );
    }

    private void validateDate(String value) {

        try {

            LocalDate date =
                LocalDate.parse(value);

            LocalDate today =
                LocalDate.now(PHILIPPINE_ZONE);

            if (date.isBefore(today)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Date cannot be in the past."
                );
            }

            if (date.isAfter(today.plusDays(90))) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Date must be within the next 90 days."
                );
            }

        } catch (DateTimeParseException exception) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Date must use YYYY-MM-DD format."
            );
        }
    }

    private void validateOrderId(String orderId) {

        if (orderId == null ||

            !orderId.matches(
                "^[a-zA-Z0-9_-]{1,100}$"
            )) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid order ID."
            );
        }
    }

    private void requireAuthentication(
        AuthPrincipal principal
    ) {

        if (principal == null) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Authentication required."
            );
        }
    }

    private void requireAdmin(
        AuthPrincipal principal
    ) {

        requireAuthentication(principal);

        if (!principal.admin()) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Administrator access required."
            );
        }
    }
}
