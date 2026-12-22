package com.novahamo.certiflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryDtos() {

    public record CategoryResponse(
            Long id,
            String code,
            String name,
            String certificateHeading,
            String completionPhrase,
            String descriptionTemplate,
            String idPrefix,
            String accentColor,
            boolean active,
            int displayOrder,
            long certificateCount
    ) {}

    public record CategoryRequest(
            @NotBlank(message = "Category code is required")
            @Pattern(regexp = "^[A-Z0-9_]{2,50}$", message = "Code must be 2-50 uppercase letters, numbers, or underscores")
            String code,

            @NotBlank(message = "Category name is required")
            @Size(max = 120)
            String name,

            @NotBlank(message = "Certificate heading is required")
            @Size(max = 180)
            String certificateHeading,

            @NotBlank(message = "Completion phrase is required")
            @Size(max = 240)
            String completionPhrase,

            @NotBlank(message = "Description template is required")
            String descriptionTemplate,

            @NotBlank(message = "ID prefix is required")
            @Pattern(regexp = "^[A-Z0-9]{2,10}$", message = "ID prefix must be 2-10 uppercase letters or digits")
            String idPrefix,

            @Size(max = 20)
            String accentColor,

            Boolean active,
            Integer displayOrder
    ) {}
}
