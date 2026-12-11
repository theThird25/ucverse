
package com.ucverse.merch.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.ucverse.merch.dto.CartItemRequest;
import com.ucverse.merch.dto.CartQuantityRequest;
import com.ucverse.merch.dto.CartMergeRequest;
import com.ucverse.merch.dto.CartResponse;

import com.ucverse.merch.repository.CartRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class CartService {

    private final CartRepository repository;

    public CartService(
            CartRepository repository
    ) {

        this.repository = repository;
    }

    public CartResponse getCart(
            AuthPrincipal principal
    ) {

        requireCustomer(principal);

        return repository.getCart(
                principal.uid()
        );
    }

    public CartResponse addItem(

            AuthPrincipal principal,

            CartItemRequest request

    ) {

        requireCustomer(principal);

        validateProductId(
                request.productId()
        );

        validateSize(request.size());

        return repository.addItem(

                principal.uid(),

                request
        );
    }

    public CartResponse updateQuantity(

            AuthPrincipal principal,

            CartQuantityRequest request

    ) {

        requireCustomer(principal);

        validateProductId(
                request.productId()
        );

        validateSize(request.size());

        return repository.updateQuantity(

                principal.uid(),

                request
        );
    }

    public CartResponse removeItem(

            AuthPrincipal principal,

            String productId,

            String size

    ) {

        requireCustomer(principal);

        validateProductId(productId);

        validateSize(size);

        return repository.removeItem(

                principal.uid(),

                productId,

                size
        );
    }

    public CartResponse mergeCart(

            AuthPrincipal principal,

            CartMergeRequest request

    ) {

        requireCustomer(principal);

        for (CartItemRequest item
                : request.items()) {

            validateProductId(
                    item.productId()
            );

            validateSize(item.size());
        }

        return repository.mergeCart(

                principal.uid(),

                request
        );
    }

    public CartResponse clearCart(
            AuthPrincipal principal
    ) {

        requireCustomer(principal);

        return repository.clearCart(
                principal.uid()
        );
    }

    private void requireCustomer(
            AuthPrincipal principal
    ) {

        if (principal == null

                || principal.admin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Customer access required."
            );
        }
    }

    private void validateProductId(
            String productId
    ) {

        if (productId == null

                || !productId.matches(
                    "^[a-zA-Z0-9_-]{1,100}$"
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product ID."
            );
        }
    }

    private void validateSize(
            String size
    ) {

        if (size == null

                || size.isBlank()

                || size.length() > 30

                || !size.equals(size.trim())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product size."
            );
        }
    }
}
