package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.dto.CertificateDtos.PublicVerificationResponse;
import com.novahamo.certiflow.dto.SettingsDtos.PublicSettingsResponse;
import com.novahamo.certiflow.service.CertificateService;
import com.novahamo.certiflow.service.SettingsService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class PublicVerificationController {

    private final CertificateService certificates;
    private final SettingsService settings;

    public PublicVerificationController(CertificateService certificates, SettingsService settings) {
        this.certificates = certificates;
        this.settings = settings;
    }

    @GetMapping("/verify/{code}")
    public PublicVerificationResponse verify(
            @PathVariable String code,
            @RequestParam(defaultValue = "QR_SCAN") String source,
            HttpServletRequest request) {
        return certificates.verifyPublic(code, source, request.getHeader("User-Agent"));
    }

    @GetMapping("/settings")
    public PublicSettingsResponse publicSettings() {
        return settings.getPublicSettings();
    }
}
