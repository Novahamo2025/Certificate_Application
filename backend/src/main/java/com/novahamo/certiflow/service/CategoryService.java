package com.novahamo.certiflow.service;

import com.novahamo.certiflow.dto.CategoryDtos.CategoryRequest;
import com.novahamo.certiflow.dto.CategoryDtos.CategoryResponse;
import com.novahamo.certiflow.entity.CertificateCategory;
import com.novahamo.certiflow.exception.BadRequestException;
import com.novahamo.certiflow.exception.ResourceNotFoundException;
import com.novahamo.certiflow.repository.CertificateCategoryRepository;
import com.novahamo.certiflow.repository.CertificateRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CertificateCategoryRepository categoryRepository;
    private final CertificateRepository certificateRepository;

    public CategoryService(
            CertificateCategoryRepository categoryRepository,
            CertificateRepository certificateRepository) {
        this.categoryRepository = categoryRepository;
        this.certificateRepository = certificateRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll(boolean activeOnly) {
        List<CertificateCategory> list = activeOnly
                ? categoryRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc()
                : categoryRepository.findAllByOrderByDisplayOrderAscIdAsc();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CertificateCategory getEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate category not found: " + id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        String code = req.code().trim().toUpperCase();
        if (categoryRepository.existsByCodeIgnoreCase(code)) {
            throw new BadRequestException("A category with code '" + code + "' already exists.");
        }
        CertificateCategory cat = new CertificateCategory();
        cat.setCode(code);
        applyFields(cat, req);
        if (req.displayOrder() == null) {
            cat.setDisplayOrder((int) categoryRepository.count() + 1);
        }
        return toResponse(categoryRepository.save(cat));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req) {
        CertificateCategory cat = getEntity(id);
        String nextCode = req.code().trim().toUpperCase();
        if (!cat.getCode().equalsIgnoreCase(nextCode) && categoryRepository.existsByCodeIgnoreCase(nextCode)) {
            throw new BadRequestException("Another category already uses code '" + nextCode + "'.");
        }
        cat.setCode(nextCode);
        applyFields(cat, req);
        return toResponse(categoryRepository.save(cat));
    }

    private void applyFields(CertificateCategory cat, CategoryRequest req) {
        cat.setName(req.name().trim());
        cat.setCertificateHeading(req.certificateHeading().trim().toUpperCase());
        cat.setCompletionPhrase(req.completionPhrase().trim().toUpperCase());
        cat.setDescriptionTemplate(req.descriptionTemplate().trim());
        cat.setIdPrefix(req.idPrefix().trim().toUpperCase());
        String accent = req.accentColor();
        cat.setAccentColor(accent == null || accent.isBlank() ? "#0d4a3e" : accent.trim());
        if (req.active() != null) {
            cat.setActive(req.active());
        }
        if (req.displayOrder() != null) {
            cat.setDisplayOrder(req.displayOrder());
        }
    }

    private CategoryResponse toResponse(CertificateCategory c) {
        return new CategoryResponse(
                c.getId(),
                c.getCode(),
                c.getName(),
                c.getCertificateHeading(),
                c.getCompletionPhrase(),
                c.getDescriptionTemplate(),
                c.getIdPrefix(),
                c.getAccentColor(),
                c.isActive(),
                c.getDisplayOrder(),
                certificateRepository.countByCategoryId(c.getId())
        );
    }
}
