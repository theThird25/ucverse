
package com.ucverse.merch.service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;

import com.ucverse.merch.dto.CategoryRequest;
import com.ucverse.merch.dto.CategoryResponse;
import com.ucverse.merch.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(
            CategoryRepository repository
    ) {
        this.repository = repository;
    }

    public List<CategoryResponse> getCategories(
            boolean includeInactive
    ) {

        return repository.findAll()
                .stream()
                .map(CategoryResponse::from)
                .filter(category ->
                        includeInactive || category.isActive()
                )
                .sorted(
                        Comparator.comparing(
                                CategoryResponse::name
                        )
                )
                .toList();
    }

    public CategoryResponse saveCategory(
            String id,
            CategoryRequest request
    ) {

        validateId(id);

        // Legacy PUT callers omit create and retain upsert semantics.
        boolean create = request.create() != null ? request.create() : !repository.findById(id).exists();

        Map<String, Object> data = new HashMap<>();

        data.put("name", request.name().trim());

        data.put(
                "description",
                request.description() == null
                        ? ""
                        : request.description().trim()
        );

        data.put(
                "updatedAt",
                FieldValue.serverTimestamp()
        );

        if (create) {

            data.put("isActive", true);

            data.put(
                    "createdAt",
                    FieldValue.serverTimestamp()
            );
        }

        repository.save(id, data, create);

        return CategoryResponse.from(
                repository.findById(id)
        );
    }

    public void requireActiveCategory(String id) {

        validateId(id);

        DocumentSnapshot document =
                repository.findById(id);

        if (!document.exists()
                || !Boolean.TRUE.equals(
                        document.getBoolean("isActive")
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or inactive category."
            );
        }
    }

    private void validateId(String id) {

        if (id == null
                || !id.matches("^[a-z0-9-]{2,50}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid category ID."
            );
        }
    }
}
