
package com.ucverse.merch.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentSnapshot;

import com.ucverse.merch.dto.InventoryAdjustmentRequest;
import com.ucverse.merch.dto.InventoryResponse;
import com.ucverse.merch.dto.InventoryTransactionResponse;

import com.ucverse.merch.model.InventoryOperation;
import com.ucverse.merch.repository.InventoryRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class InventoryService {

    private final InventoryRepository repository;

    public InventoryService(
            InventoryRepository repository
    ) {

        this.repository = repository;
    }

    public List<InventoryResponse> getInventory() {

        return repository.findAllProducts()
                .stream()
                .map(InventoryResponse::from)
                .sorted(
                        Comparator.comparing(
                                InventoryResponse::productName,
                                String.CASE_INSENSITIVE_ORDER
                        )
                )
                .toList();
    }

    public InventoryResponse getProductInventory(
            String productId
    ) {

        validateProductId(productId);

        DocumentSnapshot product =
                repository.findProduct(productId);

        if (!product.exists()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found."
            );
        }

        return InventoryResponse.from(product);
    }

    public List<InventoryResponse> getLowStock() {

        return getInventory()
                .stream()
                .filter(InventoryResponse::isActive)
                .filter(product ->
                        product.stock()
                                <= product.lowStockThreshold()
                )
                .sorted(
                        Comparator.comparingLong(
                                InventoryResponse::stock
                        )
                )
                .toList();
    }

    public InventoryTransactionResponse adjustStock(
            AuthPrincipal principal,
            InventoryAdjustmentRequest request
    ) {

        if (principal == null || !principal.admin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Administrator access is required."
            );
        }

        validateProductId(request.productId());

        InventoryOperation operation =
                request.operation();

        if (operation == InventoryOperation.SALE
                || operation == InventoryOperation.RETURN) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This operation requires the order service."
            );
        }

        if (operation != InventoryOperation.ADJUSTMENT
                && request.quantity() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero."
            );
        }

        return repository.adjustStock(
                request,
                principal.uid()
        );
    }

    public List<InventoryTransactionResponse>
            getTransactions(
                    String productId,
                    int limit
            ) {

        if (productId != null
                && !productId.isBlank()) {

            validateProductId(productId);
        }

        int safeLimit = Math.max(
                1,
                Math.min(limit, 100)
        );

        return repository.findTransactions(
                        productId,
                        safeLimit
                )
                .stream()
                .map(InventoryTransactionResponse::from)
                .toList();
    }

    private void validateProductId(String productId) {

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
}
