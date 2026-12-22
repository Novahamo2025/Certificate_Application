package com.novahamo.certiflow.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "organization_settings")
public class OrganizationSettings {

    @Id
    private Long id = 1L;

    @Column(name = "organization_name", nullable = false, length = 200)
    private String organizationName;

    @Column(name = "legal_name", nullable = false, length = 250)
    private String legalName;

    @Column(name = "subtitle_text", nullable = false, length = 250)
    private String subtitleText = "THIS CERTIFICATE IS PROUDLY PRESENTED BY";

    @Column(name = "cin", length = 100)
    private String cin;

    @Column(name = "recognition_info", length = 150)
    private String recognitionInfo;

    @Column(name = "establishment_date", length = 50)
    private String establishmentDate;

    @Column(name = "portal_status", length = 150)
    private String portalStatus;

    @Column(name = "signatory_name", nullable = false, length = 150)
    private String signatoryName;

    @Column(name = "signatory_title", nullable = false, length = 150)
    private String signatoryTitle = "Authorized Signatory";

    @Column(name = "public_base_url", nullable = false, length = 300)
    private String publicBaseUrl = "http://localhost:5173";

    @Column(name = "show_top_badges", nullable = false)
    private boolean showTopBadges = true;

    @Column(name = "custom_logo_data_url", columnDefinition = "TEXT")
    private String customLogoDataUrl;

    @Column(name = "custom_signature_data_url", columnDefinition = "TEXT")
    private String customSignatureDataUrl;

    @Column(name = "custom_seal_data_url", columnDefinition = "TEXT")
    private String customSealDataUrl;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public String getLegalName() { return legalName; }
    public void setLegalName(String legalName) { this.legalName = legalName; }
    public String getSubtitleText() { return subtitleText; }
    public void setSubtitleText(String subtitleText) { this.subtitleText = subtitleText; }
    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }
    public String getRecognitionInfo() { return recognitionInfo; }
    public void setRecognitionInfo(String recognitionInfo) { this.recognitionInfo = recognitionInfo; }
    public String getEstablishmentDate() { return establishmentDate; }
    public void setEstablishmentDate(String establishmentDate) { this.establishmentDate = establishmentDate; }
    public String getPortalStatus() { return portalStatus; }
    public void setPortalStatus(String portalStatus) { this.portalStatus = portalStatus; }
    public String getSignatoryName() { return signatoryName; }
    public void setSignatoryName(String signatoryName) { this.signatoryName = signatoryName; }
    public String getSignatoryTitle() { return signatoryTitle; }
    public void setSignatoryTitle(String signatoryTitle) { this.signatoryTitle = signatoryTitle; }
    public String getPublicBaseUrl() { return publicBaseUrl; }
    public void setPublicBaseUrl(String publicBaseUrl) { this.publicBaseUrl = publicBaseUrl; }
    public boolean isShowTopBadges() { return showTopBadges; }
    public void setShowTopBadges(boolean showTopBadges) { this.showTopBadges = showTopBadges; }
    public String getCustomLogoDataUrl() { return customLogoDataUrl; }
    public void setCustomLogoDataUrl(String customLogoDataUrl) { this.customLogoDataUrl = customLogoDataUrl; }
    public String getCustomSignatureDataUrl() { return customSignatureDataUrl; }
    public void setCustomSignatureDataUrl(String customSignatureDataUrl) { this.customSignatureDataUrl = customSignatureDataUrl; }
    public String getCustomSealDataUrl() { return customSealDataUrl; }
    public void setCustomSealDataUrl(String customSealDataUrl) { this.customSealDataUrl = customSealDataUrl; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
