package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ucverse.merch.dto.ProductRequest;
import com.ucverse.merch.dto.ProductResponse;
import com.ucverse.merch.service.ProductService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProductController {

        private final ProductService productService;

        public AdminProductController(
                        ProductService productService) {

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
                                "new");
        }

        @GetMapping("/{id}")
        public ProductResponse getProduct(
                        @PathVariable String id) {

                return productService.getProduct(
                                id,
                                true);
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public ProductResponse createProduct(
                        @Valid @RequestBody ProductRequest request) {

                return productService.createProduct(request);
        }

        @PutMapping("/{id}")
        public ProductResponse updateProduct(
                        @PathVariable String id,
                        @Valid @RequestBody ProductRequest request) {

                return productService.updateProduct(
                                id,
                                request);
        }

        // Existing endpoint retained for compatibility.

        @DeleteMapping("/{id}")
        public ProductResponse deactivateProduct(
                        @PathVariable String id) {

                return productService.deactivateProduct(id);
        }

        @PatchMapping("/{id}/deactivate")
        public ProductResponse markInactive(
                        @PathVariable String id) {

                return productService.deactivateProduct(id);
        }

        @PatchMapping("/{id}/activate")
        public ProductResponse activateProduct(
                        @PathVariable String id) {

                return productService.activateProduct(id);
        }

        @DeleteMapping("/{id}/permanent")
        @ResponseStatus(HttpStatus.NO_CONTENT)
        public void deleteProduct(
                        @PathVariable String id) {

                productService.deleteProduct(id);
        }
}