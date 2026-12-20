package com.ucverse.merch;

import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import tools.jackson.databind.json.JsonMapper;

import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;

import static java.util.Map.of;

/** Produce the versioned API inventory from the same handler mappings used by MockMvc. */
final class OpenApiContract {
    private final Map<String, Object> schemas = new TreeMap<>();
    private final Map<String, Map<String, Object>> paths = new TreeMap<>();

    private Object schema(Type type) {
        if (type instanceof ParameterizedType p) {
            Type[] args = p.getActualTypeArguments();
            if (p.getRawType() == ResponseEntity.class) return schema(args[0]);
            if (p.getRawType() == List.class) return of("type", "array", "items", schema(args[0]));
            if (p.getRawType() == Map.class) return of("type", "object", "additionalProperties", schema(args[1]));
        }
        if (!(type instanceof Class<?> c) || c == Object.class) return of();
        if (c.isEnum()) return of("type", "string", "enum", c.getEnumConstants());
        if (c == boolean.class || c == Boolean.class) return of("type", "boolean");
        if (c == long.class || c == Long.class || c == Integer.class || c == int.class) return of("type", "integer");
        if (Number.class.isAssignableFrom(c) || c == double.class) return of("type", "number");
        if (!c.isRecord()) return of("type", "string");
        String name = c.getName().substring(c.getPackageName().length() + 1).replace('$', '.');
        if (!schemas.containsKey(name)) {
            Map<String, Object> model = new TreeMap<>();
            schemas.put(name, model);
            model.put("type", "object");
            Map<String, Object> properties = new TreeMap<>();
            List<String> required = new ArrayList<>();
            for (var component : c.getRecordComponents()) {
                var accessor = component.getAccessor();
                if (accessor.isAnnotationPresent(NotBlank.class) || accessor.isAnnotationPresent(NotNull.class)
                        || accessor.isAnnotationPresent(NotEmpty.class) || accessor.isAnnotationPresent(AssertTrue.class)) {
                    required.add(component.getName());
                }
                properties.put(component.getName(), schema(component.getGenericType()));
            }
            if (!required.isEmpty()) model.put("required", required);
            model.put("properties", properties);
        }
        return of("$ref", "#/components/schemas/" + name);
    }

    private Object content(Object schema) {
        return of("application/json", of("schema", schema));
    }

    void write(RequestMappingHandlerMapping mapping) throws Exception {
        mapping.getHandlerMethods().forEach((info, handler) -> {
            Method method = handler.getMethod();
            for (String route : info.getPatternValues()) {
                if (!route.startsWith("/api/v1/")) continue;
                String path = route.substring("/api/v1".length());
                for (var verb : info.getMethodsCondition().getMethods()) {
                    Map<String, Object> op = new TreeMap<>();
                    String group = handler.getBeanType().getSimpleName().replace("Controller", "");
                    op.put("tags", List.of(group));
                    op.put("operationId", group + "_" + method.getName());
                    boolean webhook = path.equals("/payments/paymongo/webhook");
                    boolean open = webhook || path.matches("/(products|categories|psgc)(/.*)?");
                    if (open) op.put("security", List.of());
                    else op.put("x-role", path.startsWith("/admin") ? "ADMIN" :
                            path.equals("/auth/me") ? "AUTHENTICATED" : "CUSTOMER");
                    List<Object> params = new ArrayList<>();
                    for (Parameter p : method.getParameters()) {
                        if (p.isAnnotationPresent(RequestBody.class)) {
                            op.put("requestBody", of("required", true, "content", content(webhook ? of("type", "object") : schema(p.getParameterizedType()))));
                        } else if (p.isAnnotationPresent(PathVariable.class)) {
                            params.add(of("in", "path", "name", p.getName(), "required", true, "schema", schema(p.getType())));
                        } else if (p.isAnnotationPresent(RequestParam.class)) {
                            var q = p.getAnnotation(RequestParam.class);
                            params.add(of("in", "query", "name", p.getName(), "schema", schema(p.getType()),
                                    "required", q.required() && ValueConstants.DEFAULT_NONE.equals(q.defaultValue())));
                        } else if (p.isAnnotationPresent(RequestHeader.class)) {
                            if (webhook) params.add(of("in", "header", "name", "Paymongo-Signature",
                                    "required", true, "schema", of("type", "string")));
                            else params.add(of("in", "header", "name", p.getAnnotation(RequestHeader.class).value(),
                                    "schema", of("type", "string", "enum", List.of("WEB", "IOS", "ANDROID"))));
                        }
                    }
                    if (!params.isEmpty()) op.put("parameters", params);
                    var status = method.getAnnotation(ResponseStatus.class);
                    String code = status != null ? Integer.toString(status.value().value()) :
                            method.getGenericReturnType().getTypeName().endsWith("<java.lang.Void>") ? "204" : "200";
                    var result = path.startsWith("/psgc/") ? of("type", "array", "items", of("type", "object"))
                            : schema(method.getGenericReturnType());
                    op.put("responses", of(code, code.equals("204") ? of("description", "No content") :
                            of("description", "Success", "content", content(result)),
                            "default", of("description", "Request error", "content",
                                    content(schema(com.ucverse.merch.error.ErrorBody.class)))));
                    paths.computeIfAbsent(path, k -> new TreeMap<>()).put(verb.name().toLowerCase(Locale.ROOT), op);
                }
            }
        });
        var spec = of("openapi", "3.1.0", "info", of("title", "UCverse Merch Store", "version", "1.0.0",
                "description", "Online payments use simulation or PayMongo Test Mode. Use integer centavos and Firebase ID tokens."),
                "servers", List.of(of("url", "/api/v1")), "paths", paths,
                "security", List.of(of("firebase", List.of())),
                "components", of("schemas", schemas, "securitySchemes",
                        of("firebase", of("type", "http", "scheme", "bearer", "bearerFormat", "JWT"))));
        var json = JsonMapper.builder().build();
        var file = Path.of("target", "openapi.json");
        json.writerWithDefaultPrettyPrinter().writeValue(file.toFile(), spec);
        var published = Path.of("..", "docs", "openapi.json");
        if (Files.exists(published)) {
            org.junit.jupiter.api.Assertions.assertTrue(json.readTree(published.toFile()).equals(json.readTree(file.toFile())),
                    "API changed. Review target/openapi.json and update docs/openapi.json.");
        }
    }
}
