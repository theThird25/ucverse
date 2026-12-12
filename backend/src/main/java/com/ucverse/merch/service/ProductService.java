
package com.ucverse.merch.service;

import java.net.URI;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;
import com.ucverse.merch.dto.ProductRequest;
import com.ucverse.merch.dto.ProductResponse;
import com.ucverse.merch.repository.ProductRepository;

@Service
public class ProductService {

        private final ProductRepository repository;
        private final CategoryService categoryService;

        public ProductService(
                        ProductRepository repository,
                        CategoryService categoryService) {

                this.repository = repository;
                this.categoryService = categoryService;
        }

        public ProductResponse createProduct(
                        ProductRequest request) {

                categoryService.requireActiveCategory(
                                request.category());

                Map<String, Object> data = productData(request);

                Map<String, Long> stockBySize = new HashMap<>();

                for (String size : request.sizes()) {

                        stockBySize.put(size.trim(), 0L);
                }

                data.put("stockBySize", stockBySize);

                data.put("stock", 0L);
                data.put("hasOrders", false);

                data.put("lowStockThreshold", 5L);

                data.put(
                                "createdAt",
                                FieldValue.serverTimestamp());

                data.put(
                                "updatedAt",
                                FieldValue.serverTimestamp());

                String id = repository.create(data);

                return getProduct(id, true);
        }

        public void deleteProduct(String id) {

                requireProduct(id);

                repository.deletePermanently(id);
        }

        public ProductResponse updateProduct(
                        String id,
                        ProductRequest request) {

                ProductResponse existing = getProduct(id, true);

                List<String> requestedSizes = request.sizes()
                                .stream()
                                .map(String::trim)
                                .distinct()
                                .toList();

                if (!existing.sizes().equals(requestedSizes)) {

                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Product sizes cannot be changed through ordinary product editing.");
                }

                categoryService.requireActiveCategory(
                                request.category());

                Map<String, Object> data = productData(request);

                data.put(
                                "updatedAt",
                                FieldValue.serverTimestamp());

                repository.update(id, data);

                return getProduct(id, true);
        }

        public ProductResponse getProduct(
                        String id,
                        boolean includeInactive) {

                DocumentSnapshot document = requireProduct(id);

                ProductResponse product = ProductResponse.from(document);

                if (!includeInactive && !product.isActive()) {

                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Product not found.");
                }

                return product;
        }

        public List<ProductResponse> getProducts(
                        boolean includeInactive,
                        String search,
                        String category,
                        Long minPrice,
                        Long maxPrice,
                        Boolean inStock,
                        Boolean featured,
                        String sort) {

                if ((minPrice != null && minPrice < 0)
                                || (maxPrice != null && maxPrice < 0)
                                || (minPrice != null
                                                && maxPrice != null
                                                && minPrice > maxPrice)) {

                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid price range.");
                }

                String keyword = search == null
                                ? ""
                                : search.trim().toLowerCase(Locale.ROOT);

                return repository.findAll(includeInactive)
                                .stream()
                                .map(ProductResponse::from)

                                .filter(product -> keyword.isEmpty()
                                                || contains(product.name(), keyword)
                                                || contains(
                                                                product.description(),
                                                                keyword))

                                .filter(product -> category == null
                                                || category.isBlank()
                                                || category.equals(product.category()))

                                .filter(product -> minPrice == null
                                                || product.priceCentavos() >= minPrice)

                                .filter(product -> maxPrice == null
                                                || product.priceCentavos() <= maxPrice)

                                .filter(product -> inStock == null
                                                || (product.stock() > 0) == inStock)

                                .filter(product -> featured == null
                                                || product.isFeatured() == featured)

                                .sorted(sortComparator(sort))

                                .toList();
        }

        public ProductResponse deactivateProduct(
                        String id) {

                requireProduct(id);

                repository.update(
                                id,
                                Map.of(
                                                "isActive", false,
                                                "isFeatured", false,
                                                "updatedAt",
                                                FieldValue.serverTimestamp()));

                return getProduct(id, true);
        }

        public ProductResponse activateProduct(
                        String id) {

                ProductResponse product = getProduct(id, true);

                categoryService.requireActiveCategory(
                                product.category());

                repository.update(
                                id,
                                Map.of(
                                                "isActive", true,
                                                "updatedAt",
                                                FieldValue.serverTimestamp()));

                return getProduct(id, true);
        }

        private DocumentSnapshot requireProduct(
                        String id) {

                if (id == null
                                || !id.matches("^[a-zA-Z0-9_-]{1,100}$")) {

                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid product ID.");
                }

                DocumentSnapshot document = repository.findById(id);

                if (!document.exists()) {

                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Product not found.");
                }

                return document;
        }

        private Map<String, Object> productData(
                        ProductRequest request) {

                validateImage(request.image());

                request.images().forEach(this::validateImage);

                List<String> sizes = request.sizes()
                                .stream()
                                .map(String::trim)
                                .distinct()
                                .toList();

                Map<String, Object> data = new HashMap<>();

                data.put("name", request.name().trim());

                data.put(
                                "description",
                                request.description().trim());

                data.put("category", request.category());

                data.put(
                                "priceCentavos",
                                request.priceCentavos());

                data.put("image", request.image());

                data.put(
                                "images",
                                request.images().stream()
                                                .distinct()
                                                .toList());

                data.put("sizes", sizes);

                data.put("isActive", request.isActive());

                data.put(
                                "isFeatured",
                                request.isActive()
                                                && request.isFeatured());

                return data;
        }

        private void validateImage(String value) {

                if (value.matches(
                                "^/images/products/[a-zA-Z0-9._-]+$")) {
                        return;
                }

                try {

                        URI uri = URI.create(value);

                        if ("https".equalsIgnoreCase(uri.getScheme())
                                        && uri.getHost() != null
                                        && uri.getUserInfo() == null) {
                                return;
                        }

                } catch (IllegalArgumentException ignored) {
                        // Invalid URI.
                }

                throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Invalid product image URL.");
        }

        private boolean contains(
                        String value,
                        String keyword) {

                return value != null
                                && value.toLowerCase(Locale.ROOT)
                                                .contains(keyword);
        }

        private Comparator<ProductResponse> sortComparator(
                        String sort) {

                Comparator<ProductResponse> newest = Comparator.comparing(
                                ProductResponse::createdAt,
                                Comparator.nullsLast(
                                                Comparator.reverseOrder()));

                String selected = sort == null
                                ? "featured"
                                : sort;

                return switch (selected) {

                        case "price-low" ->
                                Comparator.comparingLong(
                                                ProductResponse::priceCentavos);

                        case "price-high" ->
                                Comparator.comparingLong(
                                                ProductResponse::priceCentavos).reversed();

                        case "name" ->
                                Comparator.comparing(
                                                ProductResponse::name,
                                                String.CASE_INSENSITIVE_ORDER);

                        case "new" -> newest;

                        case "featured" ->
                                Comparator.comparing(
                                                ProductResponse::isFeatured)
                                                .reversed()
                                                .thenComparing(newest);

                        default ->
                                throw new ResponseStatusException(
                                                HttpStatus.BAD_REQUEST,
                                                "Invalid sorting option.");
                };
        }
}
