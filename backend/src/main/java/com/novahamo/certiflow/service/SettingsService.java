package com.novahamo.certiflow.service;

import com.novahamo.certiflow.dto.SettingsDtos.PublicSettingsResponse;
import com.novahamo.certiflow.dto.SettingsDtos.SettingsResponse;
import com.novahamo.certiflow.dto.SettingsDtos.SettingsUpdateRequest;
import com.novahamo.certiflow.entity.OrganizationSettings;
import com.novahamo.certiflow.exception.BadRequestException;
import com.novahamo.certiflow.repository.OrganizationSettingsRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    private static final long SINGLETON_ID = 1L;
    private final OrganizationSettingsRepository repository;
    private final String defaultPublicBaseUrl;
    private final int maxUploadChars;

    public SettingsService(
            OrganizationSettingsRepository repository,
            @Value("${app.public-base-url:http://localhost:5173}") String defaultPublicBaseUrl,
            @Value("${app.max-upload-chars:2800000}") int maxUploadChars) {
        this.repository = repository;
        this.defaultPublicBaseUrl = stripTrailingSlash(defaultPublicBaseUrl);
        this.maxUploadChars = maxUploadChars;
    }

    @Transactional(readOnly = true)
    public OrganizationSettings getEntity() {
        return repository.findById(SINGLETON_ID).orElseGet(this::buildFallback);
    }

    @Transactional(readOnly = true)
    public SettingsResponse getSettings() {
        OrganizationSettings s = getEntity();
        return new SettingsResponse(
                s.getOrganizationName(),
                s.getLegalName(),
                s.getSubtitleText(),
                s.getCin(),
                s.getRecognitionInfo(),
                s.getEstablishmentDate(),
                s.getPortalStatus(),
                s.getSignatoryName(),
                s.getSignatoryTitle(),
                normalizeBaseUrl(s.getPublicBaseUrl()),
                s.isShowTopBadges(),
                s.getCustomLogoDataUrl(),
                s.getCustomSignatureDataUrl(),
                s.getCustomSealDataUrl(),
                s.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public PublicSettingsResponse getPublicSettings() {
        OrganizationSettings s = getEntity();
        return toPublicResponse(s);
    }

    public PublicSettingsResponse toPublicResponse(OrganizationSettings s) {
        return new PublicSettingsResponse(
                s.getOrganizationName(),
                s.getLegalName(),
                s.getSubtitleText(),
                s.getCin(),
                s.getRecognitionInfo(),
                s.getEstablishmentDate(),
                s.getPortalStatus(),
                s.getSignatoryName(),
                s.getSignatoryTitle(),
                normalizeBaseUrl(s.getPublicBaseUrl()),
                s.isShowTopBadges(),
                s.getCustomLogoDataUrl(),
                s.getCustomSignatureDataUrl(),
                s.getCustomSealDataUrl()
        );
    }

    @Transactional
    public SettingsResponse updateSettings(SettingsUpdateRequest req) {
        validateDataUrl("logo", req.customLogoDataUrl());
        validateDataUrl("signature", req.customSignatureDataUrl());
        validateDataUrl("seal", req.customSealDataUrl());

        String normalizedUrl = normalizeBaseUrl(req.publicBaseUrl());
        if (!(normalizedUrl.startsWith("http://") || normalizedUrl.startsWith("https://"))) {
            throw new BadRequestException("Public verification base URL must start with http:// or https://");
        }

        OrganizationSettings s = repository.findById(SINGLETON_ID).orElseGet(this::buildFallback);
        s.setId(SINGLETON_ID);
        s.setOrganizationName(req.organizationName().trim());
        s.setLegalName(req.legalName().trim());
        s.setSubtitleText(req.subtitleText().trim());
        s.setCin(trimOrNull(req.cin()));
        s.setRecognitionInfo(trimOrNull(req.recognitionInfo()));
        s.setEstablishmentDate(trimOrNull(req.establishmentDate()));
        s.setPortalStatus(trimOrNull(req.portalStatus()));
        s.setSignatoryName(req.signatoryName().trim());
        s.setSignatoryTitle(req.signatoryTitle().trim());
        s.setPublicBaseUrl(normalizedUrl);
        s.setShowTopBadges(req.showTopBadges());
        s.setCustomLogoDataUrl(blankToNull(req.customLogoDataUrl()));
        s.setCustomSignatureDataUrl(blankToNull(req.customSignatureDataUrl()));
        s.setCustomSealDataUrl(blankToNull(req.customSealDataUrl()));

        OrganizationSettings saved = repository.save(s);
        return new SettingsResponse(
                saved.getOrganizationName(),
                saved.getLegalName(),
                saved.getSubtitleText(),
                saved.getCin(),
                saved.getRecognitionInfo(),
                saved.getEstablishmentDate(),
                saved.getPortalStatus(),
                saved.getSignatoryName(),
                saved.getSignatoryTitle(),
                saved.getPublicBaseUrl(),
                saved.isShowTopBadges(),
                saved.getCustomLogoDataUrl(),
                saved.getCustomSignatureDataUrl(),
                saved.getCustomSealDataUrl(),
                saved.getUpdatedAt()
        );
    }

    public String resolveVerifyBaseUrl() {
        String configured = getEntity().getPublicBaseUrl();
        return normalizeBaseUrl(configured);
    }

    private void validateDataUrl(String label, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        if (value.length() > maxUploadChars) {
            throw new BadRequestException("Uploaded " + label + " image exceeds the maximum allowed size (~2 MB).");
        }
        String lower = value.toLowerCase();
        boolean validPrefix = lower.startsWith("data:image/png;base64,")
                || lower.startsWith("data:image/jpeg;base64,")
                || lower.startsWith("data:image/webp;base64,");
        if (!validPrefix) {
            throw new BadRequestException("Uploaded " + label + " must be a PNG, JPEG, or WebP image.");
        }
    }

    private String normalizeBaseUrl(String raw) {
        if (raw == null || raw.isBlank()) {
            return defaultPublicBaseUrl;
        }
        return stripTrailingSlash(raw.trim());
    }

    private static String stripTrailingSlash(String url) {
        String result = url;
        while (result.endsWith("/")) {
            result = result.substring(0, result.length() - 1);
        }
        return result;
    }

    private static String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value;
    }

    private OrganizationSettings buildFallback() {
        OrganizationSettings s = new OrganizationSettings();
        s.setId(SINGLETON_ID);
        s.setOrganizationName("Novahamo Technologies Pvt. Ltd.");
        s.setLegalName("Novahamo Technologies Private Limited");
        s.setSubtitleText("THIS CERTIFICATE IS PROUDLY PRESENTED BY");
        s.setSignatoryName("S. Haritha");
        s.setSignatoryTitle("Authorized Signatory");
        s.setPublicBaseUrl(defaultPublicBaseUrl);
        s.setShowTopBadges(true);
        return s;
    }
}
