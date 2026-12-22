package com.novahamo.certiflow.dto;

import java.util.List;

public record DashboardDtos() {

    public record CategoryCount(
            Long categoryId,
            String code,
            String name,
            String idPrefix,
            String accentColor,
            long count
    ) {}

    public record DashboardStatsResponse(
            long totalCertificates,
            long activeCertificates,
            long revokedCertificates,
            long insideInstituteCount,
            long outsideInstituteCount,
            long totalCategories,
            long totalQrScans,
            List<CategoryCount> byCategory,
            List<CertificateDtos.CertificateResponse> recentCertificates
    ) {}
}
