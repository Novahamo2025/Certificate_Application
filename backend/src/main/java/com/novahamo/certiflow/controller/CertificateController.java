package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.dto.CertificateDtos.*;
import com.novahamo.certiflow.entity.CertificateStatus;
import com.novahamo.certiflow.entity.StudentType;
import com.novahamo.certiflow.service.CertificateService;
import com.novahamo.certiflow.service.QrCodeService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    private final CertificateService certificates;
    private final QrCodeService qrCodes;

    public CertificateController(CertificateService certificates, QrCodeService qrCodes) {
        this.certificates = certificates;
        this.qrCodes = qrCodes;
    }

    @GetMapping
    public PageResponse<CertificateResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categoryCode,
            @RequestParam(required = false) CertificateStatus status,
            @RequestParam(required = false) StudentType studentType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return certificates.search(q, categoryId, categoryCode, status, studentType, page, size);
    }

    @GetMapping("/{id}")
    public CertificateResponse one(@PathVariable Long id) {
        return certificates.getById(id);
    }

    @GetMapping("/code/{code}")
    public CertificateResponse byCode(@PathVariable String code) {
        return certificates.getByCode(code);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CertificateResponse issue(@Valid @RequestBody CertificateRequest body) {
        return certificates.issue(body);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    public BulkIssueResponse bulkIssue(@Valid @RequestBody BulkIssueRequest body) {
        return certificates.bulkIssue(body);
    }

    @PutMapping("/{id}")
    public CertificateResponse update(@PathVariable Long id, @Valid @RequestBody CertificateRequest body) {
        return certificates.update(id, body);
    }

    @PostMapping("/{id}/revoke")
    public CertificateResponse revoke(@PathVariable Long id, @Valid @RequestBody RevokeRequest body) {
        return certificates.revoke(id, body.reason());
    }

    @PostMapping("/{id}/restore")
    public CertificateResponse restore(@PathVariable Long id) {
        return certificates.restore(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long id) {
        certificates.delete(id);
    }

    @GetMapping(value = "/{code}/qr", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> qr(@PathVariable String code, @RequestParam(defaultValue = "320") int size) {
        String verifyUrl = certificates.buildVerifyUrlForCode(code);
        byte[] png = qrCodes.generatePng(verifyUrl, size);
        return ResponseEntity.ok()
                .header("X-Verify-Url", verifyUrl)
                .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES))
                .contentType(MediaType.IMAGE_PNG)
                .body(png);
    }

    @GetMapping(value = "/export/csv", produces = "text/csv; charset=UTF-8")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categoryCode,
            @RequestParam(required = false) CertificateStatus status,
            @RequestParam(required = false) StudentType studentType) {
        byte[] csv = certificates.exportCsv(q, categoryId, categoryCode, status, studentType);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"certificates-export.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }
}
