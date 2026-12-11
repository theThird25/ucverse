
package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.ucverse.merch.dto.CategoryResponse;
import com.ucverse.merch.service.CategoryService;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(
            CategoryService categoryService
    ) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> getCategories() {

        return categoryService.getCategories(false);
    }
}
