
package com.ucverse.merch.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.CategoryRequest;
import com.ucverse.merch.dto.CategoryResponse;
import com.ucverse.merch.service.CategoryService;

@RestController
@RequestMapping("/api/v1/admin/categories")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryController {

    private final CategoryService categoryService;

    public AdminCategoryController(
            CategoryService categoryService
    ) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> getCategories() {

        return categoryService.getCategories(true);
    }

    @PutMapping("/{id}")
    public CategoryResponse saveCategory(
            @PathVariable String id,
            @Valid @RequestBody CategoryRequest request
    ) {

        return categoryService.saveCategory(
                id,
                request
        );
    }
}
