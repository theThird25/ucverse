package com.ucverse.merch.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.ucverse.merch.dto.CategoryRequest;
import com.ucverse.merch.dto.CategoryResponse;
import com.ucverse.merch.repository.CategoryRepository;
import com.ucverse.merch.service.CategoryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/categories")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryController {

    private final CategoryService categoryService;

    private final CategoryRepository categoryRepository;

    public AdminCategoryController(
            CategoryService categoryService,
            CategoryRepository categoryRepository) {

        this.categoryService = categoryService;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public List<CategoryResponse> getCategories() {

        return categoryService.getCategories(true);
    }

    @PutMapping("/{id}")
    public CategoryResponse saveCategory(
            @PathVariable String id,
            @Valid @RequestBody CategoryRequest request) {

        return categoryService.saveCategory(
                id,
                request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(
            @PathVariable String id) {

        if (id == null
                || !id.matches("^[a-zA-Z0-9_-]{1,100}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid category ID.");
        }

        categoryRepository.delete(id);
    }
}