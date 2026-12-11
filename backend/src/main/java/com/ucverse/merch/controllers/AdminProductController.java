
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.ProductRequest;
import com.ucverse.merch.dto.ProductResponse;
import com.ucverse.merch.service.ProductService;

@RestController
@RequestMapping("/api/v1/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProductController {

    private final ProductService productService;

    public AdminProductController(
            ProductService productService
    ) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> getProducts() {

        return productService.getProducts(
                true,
                null,
                null,
                null,
                null,
                null,
                null,
                "new"
        );
    }

    @GetMapping("/{id}")
    public ProductResponse getProduct(
            @PathVariable String id
    ) {

        return productService.getProduct(
                id,
                true
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse createProduct(
            @Valid @RequestBody ProductRequest request
    ) {

        return productService.createProduct(request);
    }

    @PutMapping("/{id}")
    public ProductResponse updateProduct(
            @PathVariable String id,
            @Valid @RequestBody ProductRequest request
    ) {

        return productService.updateProduct(
                id,
                request
        );
    }

    @DeleteMapping("/{id}")
    public ProductResponse deactivateProduct(
            @PathVariable String id
    ) {

        return productService.deactivateProduct(id);
    }

    @PatchMapping("/{id}/activate")
    public ProductResponse activateProduct(
            @PathVariable String id
    ) {

        return productService.activateProduct(id);
    }
}
