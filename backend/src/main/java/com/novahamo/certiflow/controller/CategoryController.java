package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.dto.CategoryDtos.CategoryRequest;
import com.novahamo.certiflow.dto.CategoryDtos.CategoryResponse;
import com.novahamo.certiflow.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    @GetMapping
    public List<CategoryResponse> list(@RequestParam(defaultValue = "false") boolean activeOnly) {
        return service.listAll(activeOnly);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest body) {
        return service.create(body);
    }

    @PutMapping("/{id}")
    public CategoryResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest body) {
        return service.update(id, body);
    }
}
