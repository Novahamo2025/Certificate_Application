package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.dto.DashboardDtos.DashboardStatsResponse;
import com.novahamo.certiflow.service.CertificateService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final CertificateService certificates;

    public DashboardController(CertificateService certificates) {
        this.certificates = certificates;
    }

    @GetMapping("/stats")
    public DashboardStatsResponse stats() {
        return certificates.getDashboardStats();
    }
}
