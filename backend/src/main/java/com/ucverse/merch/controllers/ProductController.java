
package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.ProductResponse;
import com.ucverse.merch.service.ProductService;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(
            ProductService productService
    ) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> getProducts(

            @RequestParam(required = false)
            String search,

            @RequestParam(required = false)
            String category,

            @RequestParam(required = false)
            Long minPrice,

            @RequestParam(required = false)
            Long maxPrice,

            @RequestParam(required = false)
            Boolean inStock,

            @RequestParam(required = false)
            Boolean featured,

            @RequestParam(defaultValue = "featured")
            String sort

    ) {

        return productService.getProducts(
                false,
                search,
                category,
                minPrice,
                maxPrice,
                inStock,
                featured,
                sort
        );
    }

    @GetMapping("/{id}")
    public ProductResponse getProduct(
            @PathVariable String id
    ) {

        return productService.getProduct(
                id,
                false
        );
    }
}
