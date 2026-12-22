package com.novahamo.certiflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record SettingsDtos() {

    public record PublicSettingsResponse(
            String organizationName,
            String legalName,
            String subtitleText,
            String cin,
            String recognitionInfo,
            String establishmentDate,
            String portalStatus,
            String signatoryName,
            String signatoryTitle,
            String publicBaseUrl,
            boolean showTopBadges,
            String customLogoDataUrl,
            String customSignatureDataUrl,
            String customSealDataUrl
    ) {}

    public record SettingsResponse(
            String organizationName,
            String legalName,
            String subtitleText,
            String cin,
            String recognitionInfo,
            String establishmentDate,
            String portalStatus,
            String signatoryName,
            String signatoryTitle,
            String publicBaseUrl,
            boolean showTopBadges,
            String customLogoDataUrl,
            String customSignatureDataUrl,
            String customSealDataUrl,
            LocalDateTime updatedAt
    ) {}

    public record SettingsUpdateRequest(
            @NotBlank(message = "Organization name is required")
            @Size(max = 200)
            String organizationName,

            @NotBlank(message = "Legal name is required")
            @Size(max = 250)
            String legalName,

            @NotBlank(message = "Subtitle text is required")
            @Size(max = 250)
            String subtitleText,

            @Size(max = 100)
            String cin,

            @Size(max = 150)
            String recognitionInfo,

            @Size(max = 50)
            String establishmentDate,

            @Size(max = 150)
            String portalStatus,

            @NotBlank(message = "Signatory name is required")
            @Size(max = 150)
            String signatoryName,

            @NotBlank(message = "Signatory title is required")
            @Size(max = 150)
            String signatoryTitle,

            @NotBlank(message = "Public verification base URL is required")
            @Size(max = 300)
            String publicBaseUrl,

            boolean showTopBadges,

            String customLogoDataUrl,
            String customSignatureDataUrl,
            String customSealDataUrl
    ) {}
}
