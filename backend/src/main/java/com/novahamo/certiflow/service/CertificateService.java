package com.novahamo.certiflow.service;

import com.novahamo.certiflow.dto.CertificateDtos.BulkIssueRequest;
import com.novahamo.certiflow.dto.CertificateDtos.BulkIssueResponse;
import com.novahamo.certiflow.dto.CertificateDtos.BulkStudentRow;
import com.novahamo.certiflow.dto.CertificateDtos.CertificateRequest;
import com.novahamo.certiflow.dto.CertificateDtos.CertificateResponse;
import com.novahamo.certiflow.dto.CertificateDtos.PageResponse;
import com.novahamo.certiflow.dto.CertificateDtos.PublicVerificationResponse;
import com.novahamo.certiflow.dto.DashboardDtos.CategoryCount;
import com.novahamo.certiflow.dto.DashboardDtos.DashboardStatsResponse;
import com.novahamo.certiflow.entity.Certificate;
import com.novahamo.certiflow.entity.CertificateCategory;
import com.novahamo.certiflow.entity.CertificateSequence;
import com.novahamo.certiflow.entity.CertificateStatus;
import com.novahamo.certiflow.entity.OrganizationSettings;
import com.novahamo.certiflow.entity.StudentType;
import com.novahamo.certiflow.entity.VerificationLog;
import com.novahamo.certiflow.exception.BadRequestException;
import com.novahamo.certiflow.exception.ResourceNotFoundException;
import com.novahamo.certiflow.repository.CertificateCategoryRepository;
import com.novahamo.certiflow.repository.CertificateRepository;
import com.novahamo.certiflow.repository.CertificateSequenceRepository;
import com.novahamo.certiflow.repository.VerificationLogRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final CertificateCategoryRepository categoryRepository;
    private final CertificateSequenceRepository sequenceRepository;
    private final VerificationLogRepository verificationLogRepository;
    private final CategoryService categoryService;
    private final SettingsService settingsService;

    public CertificateService(
            CertificateRepository certificateRepository,
            CertificateCategoryRepository categoryRepository,
            CertificateSequenceRepository sequenceRepository,
            VerificationLogRepository verificationLogRepository,
            CategoryService categoryService,
            SettingsService settingsService) {
        this.certificateRepository = certificateRepository;
        this.categoryRepository = categoryRepository;
        this.sequenceRepository = sequenceRepository;
        this.verificationLogRepository = verificationLogRepository;
        this.categoryService = categoryService;
        this.settingsService = settingsService;
    }

    @Transactional(readOnly = true)
    public PageResponse<CertificateResponse> search(
            String query,
            Long categoryId,
            String categoryCode,
            CertificateStatus status,
            StudentType studentType,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt", "id"));

        Specification<Certificate> spec = buildSpec(query, categoryId, categoryCode, status, studentType);
        Page<Certificate> result = certificateRepository.findAll(spec, pageable);

        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();
        List<CertificateResponse> items = result.getContent().stream()
                .map(c -> toResponse(c, settings, baseUrl))
                .toList();

        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public CertificateResponse getById(Long id) {
        Certificate c = findEntity(id);
        return toResponse(c, settingsService.getEntity(), settingsService.resolveVerifyBaseUrl());
    }

    @Transactional(readOnly = true)
    public CertificateResponse getByCode(String code) {
        Certificate c = certificateRepository.findByCertificateCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found for ID: " + code));
        return toResponse(c, settingsService.getEntity(), settingsService.resolveVerifyBaseUrl());
    }

    @Transactional
    public CertificateResponse issue(CertificateRequest req) {
        validateDates(req.startDate(), req.endDate());
        CertificateCategory category = categoryService.getEntity(req.categoryId());
        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();

        String code;
        if (req.customCertificateCode() != null && !req.customCertificateCode().isBlank()) {
            code = req.customCertificateCode().trim().toUpperCase(Locale.ROOT);
            if (!code.matches("^[A-Z0-9\\-_]{4,40}$")) {
                throw new BadRequestException("Custom certificate ID must be 4-40 uppercase letters, digits, hyphens, or underscores.");
            }
            if (certificateRepository.existsByCertificateCodeIgnoreCase(code)) {
                throw new BadRequestException("Certificate ID '" + code + "' already exists.");
            }
        } else {
            code = generateNextCode(category.getIdPrefix(), req.issueDate() != null ? req.issueDate() : req.endDate());
        }

        Certificate entity = new Certificate();
        entity.setCertificateCode(code);
        entity.setVerificationToken(UUID.randomUUID().toString());
        entity.setCategory(category);
        entity.setStudentName(req.studentName().trim());
        entity.setRollNumber(trimUpperOrNull(req.rollNumber()));
        entity.setStudentEmail(trimOrNull(req.studentEmail()));
        entity.setPhone(trimOrNull(req.phone()));
        entity.setInstitution(trimOrNull(req.institution()));
        entity.setStudentType(req.studentType() != null ? req.studentType() : StudentType.INSIDE_INSTITUTE);
        entity.setDepartment(trimOrNull(req.department()));
        entity.setProgramTitle(req.programTitle().trim());
        entity.setShortProgramName(trimOrNull(req.shortProgramName()));
        entity.setProjectTitle(trimOrNull(req.projectTitle()));
        entity.setMentorName(trimOrNull(req.mentorName()));
        entity.setDurationLabel(trimOrNull(req.durationLabel()));
        entity.setGrade(trimOrNull(req.grade()));
        entity.setStartDate(req.startDate());
        entity.setEndDate(req.endDate());
        entity.setIssueDate(req.issueDate() != null ? req.issueDate() : LocalDate.now());
        entity.setDescriptionOverride(trimOrNull(req.descriptionOverride()));
        entity.setStatus(CertificateStatus.ACTIVE);

        Certificate saved = certificateRepository.save(entity);
        return toResponse(saved, settings, baseUrl);
    }

    @Transactional
    public BulkIssueResponse bulkIssue(BulkIssueRequest req) {
        validateDates(req.startDate(), req.endDate());
        CertificateCategory category = categoryService.getEntity(req.categoryId());
        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();
        LocalDate effectiveIssueDate = req.issueDate() != null ? req.issueDate() : LocalDate.now();

        List<CertificateResponse> issued = new ArrayList<>();
        for (BulkStudentRow row : req.students()) {
            Certificate entity = new Certificate();
            entity.setCertificateCode(generateNextCode(category.getIdPrefix(), effectiveIssueDate));
            entity.setVerificationToken(UUID.randomUUID().toString());
            entity.setCategory(category);
            entity.setStudentName(row.studentName().trim());
            entity.setRollNumber(trimUpperOrNull(row.rollNumber()));
            entity.setStudentEmail(trimOrNull(row.studentEmail()));
            entity.setPhone(trimOrNull(row.phone()));
            String rowInstitution = trimOrNull(row.institution());
            entity.setInstitution(rowInstitution != null ? rowInstitution : trimOrNull(req.institution()));
            entity.setStudentType(
                    row.studentType() != null
                            ? row.studentType()
                            : (req.studentType() != null ? req.studentType() : StudentType.INSIDE_INSTITUTE));
            entity.setDepartment(trimOrNull(row.department()));
            entity.setProgramTitle(req.programTitle().trim());
            entity.setShortProgramName(trimOrNull(req.shortProgramName()));
            entity.setProjectTitle(trimOrNull(row.projectTitle()));
            entity.setMentorName(trimOrNull(req.mentorName()));
            entity.setDurationLabel(trimOrNull(req.durationLabel()));
            entity.setGrade(trimOrNull(row.grade()));
            entity.setStartDate(req.startDate());
            entity.setEndDate(req.endDate());
            entity.setIssueDate(effectiveIssueDate);
            entity.setDescriptionOverride(trimOrNull(req.descriptionOverride()));
            entity.setStatus(CertificateStatus.ACTIVE);
            issued.add(toResponse(certificateRepository.save(entity), settings, baseUrl));
        }
        return new BulkIssueResponse(issued.size(), issued);
    }

    @Transactional
    public CertificateResponse update(Long id, CertificateRequest req) {
        validateDates(req.startDate(), req.endDate());
        Certificate entity = findEntity(id);
        CertificateCategory category = categoryService.getEntity(req.categoryId());
        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();

        entity.setCategory(category);
        entity.setStudentName(req.studentName().trim());
        entity.setRollNumber(trimUpperOrNull(req.rollNumber()));
        entity.setStudentEmail(trimOrNull(req.studentEmail()));
        entity.setPhone(trimOrNull(req.phone()));
        entity.setInstitution(trimOrNull(req.institution()));
        entity.setStudentType(req.studentType() != null ? req.studentType() : StudentType.INSIDE_INSTITUTE);
        entity.setDepartment(trimOrNull(req.department()));
        entity.setProgramTitle(req.programTitle().trim());
        entity.setShortProgramName(trimOrNull(req.shortProgramName()));
        entity.setProjectTitle(trimOrNull(req.projectTitle()));
        entity.setMentorName(trimOrNull(req.mentorName()));
        entity.setDurationLabel(trimOrNull(req.durationLabel()));
        entity.setGrade(trimOrNull(req.grade()));
        entity.setStartDate(req.startDate());
        entity.setEndDate(req.endDate());
        if (req.issueDate() != null) {
            entity.setIssueDate(req.issueDate());
        }
        entity.setDescriptionOverride(trimOrNull(req.descriptionOverride()));

        return toResponse(certificateRepository.save(entity), settings, baseUrl);
    }

    @Transactional
    public CertificateResponse revoke(Long id, String reason) {
        Certificate entity = findEntity(id);
        entity.setStatus(CertificateStatus.REVOKED);
        entity.setRevokedReason(reason.trim());
        entity.setRevokedAt(LocalDateTime.now());
        return toResponse(certificateRepository.save(entity), settingsService.getEntity(), settingsService.resolveVerifyBaseUrl());
    }

    @Transactional
    public CertificateResponse restore(Long id) {
        Certificate entity = findEntity(id);
        entity.setStatus(CertificateStatus.ACTIVE);
        entity.setRevokedReason(null);
        entity.setRevokedAt(null);
        return toResponse(certificateRepository.save(entity), settingsService.getEntity(), settingsService.resolveVerifyBaseUrl());
    }

    @Transactional
    public void delete(Long id) {
        Certificate entity = findEntity(id);
        certificateRepository.delete(entity);
    }

    @Transactional
    public PublicVerificationResponse verifyPublic(String identifier, String source, String userAgent) {
        String cleaned = identifier == null ? "" : identifier.trim();
        if (cleaned.isEmpty()) {
            throw new ResourceNotFoundException("Certificate identifier is required.");
        }
        Certificate cert = certificateRepository.findByCertificateCodeIgnoreCase(cleaned)
                .or(() -> certificateRepository.findByVerificationToken(cleaned))
                .orElseThrow(() -> new ResourceNotFoundException("No certificate matched ID '" + cleaned + "'."));

        cert.setScanCount(cert.getScanCount() + 1);
        cert.setLastVerifiedAt(LocalDateTime.now());
        certificateRepository.save(cert);

        VerificationLog log = new VerificationLog();
        log.setCertificate(cert);
        log.setSource((source == null || source.isBlank()) ? "QR_SCAN" : truncate(source.trim().toUpperCase(Locale.ROOT), 30));
        log.setUserAgent(truncate(userAgent, 300));
        verificationLogRepository.save(log);

        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();
        String verifyUrl = buildVerifyUrl(baseUrl, cert.getCertificateCode());
        boolean isValid = cert.getStatus() == CertificateStatus.ACTIVE;

        return new PublicVerificationResponse(
                isValid,
                cert.getStatus(),
                cert.getRevokedReason(),
                cert.getRevokedAt(),
                cert.getCertificateCode(),
                verifyUrl,
                "/api/certificates/" + cert.getCertificateCode() + "/qr",
                cert.getCategory().getCode(),
                cert.getCategory().getName(),
                cert.getCategory().getCertificateHeading(),
                resolveCompletionPhrase(cert),
                cert.getCategory().getAccentColor(),
                cert.getStudentName(),
                cert.getRollNumber(),
                cert.getInstitution(),
                cert.getStudentType(),
                cert.getDepartment(),
                cert.getProgramTitle(),
                cert.getShortProgramName(),
                cert.getProjectTitle(),
                cert.getMentorName(),
                cert.getDurationLabel(),
                cert.getGrade(),
                cert.getStartDate(),
                cert.getEndDate(),
                cert.getIssueDate(),
                resolveDescription(cert, settings),
                cert.getScanCount(),
                cert.getLastVerifiedAt(),
                settingsService.toPublicResponse(settings)
        );
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        OrganizationSettings settings = settingsService.getEntity();
        String baseUrl = settingsService.resolveVerifyBaseUrl();
        List<CategoryCount> counts = categoryRepository.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .map(c -> new CategoryCount(
                        c.getId(),
                        c.getCode(),
                        c.getName(),
                        c.getIdPrefix(),
                        c.getAccentColor(),
                        certificateRepository.countByCategoryId(c.getId())
                ))
                .toList();

        List<CertificateResponse> recent = certificateRepository.findTop6ByOrderByCreatedAtDesc().stream()
                .map(c -> toResponse(c, settings, baseUrl))
                .toList();

        return new DashboardStatsResponse(
                certificateRepository.count(),
                certificateRepository.countByStatus(CertificateStatus.ACTIVE),
                certificateRepository.countByStatus(CertificateStatus.REVOKED),
                certificateRepository.countByStudentType(StudentType.INSIDE_INSTITUTE),
                certificateRepository.countByStudentType(StudentType.OUTSIDE_INSTITUTE),
                categoryRepository.count(),
                certificateRepository.sumTotalScans(),
                counts,
                recent
        );
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(String query, Long categoryId, String categoryCode, CertificateStatus status, StudentType studentType) {
        Specification<Certificate> spec = buildSpec(query, categoryId, categoryCode, status, studentType);
        List<Certificate> rows = certificateRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
        String baseUrl = settingsService.resolveVerifyBaseUrl();

        StringBuilder sb = new StringBuilder();
        sb.append("Certificate ID,Category,Student Type,Student Name,Roll Number,Email,Institution,Department,Program Title,Project Title,Mentor,Duration,Grade,Start Date,End Date,Issue Date,Status,Scan Count,Verify URL\n");
        for (Certificate c : rows) {
            sb.append(csvCell(c.getCertificateCode())).append(',')
              .append(csvCell(c.getCategory().getName())).append(',')
              .append(csvCell(c.getStudentType() == StudentType.OUTSIDE_INSTITUTE ? "Outside Institute" : "Inside Institute")).append(',')
              .append(csvCell(c.getStudentName())).append(',')
              .append(csvCell(c.getRollNumber())).append(',')
              .append(csvCell(c.getStudentEmail())).append(',')
              .append(csvCell(c.getInstitution())).append(',')
              .append(csvCell(c.getDepartment())).append(',')
              .append(csvCell(c.getProgramTitle())).append(',')
              .append(csvCell(c.getProjectTitle())).append(',')
              .append(csvCell(c.getMentorName())).append(',')
              .append(csvCell(c.getDurationLabel())).append(',')
              .append(csvCell(c.getGrade())).append(',')
              .append(csvCell(String.valueOf(c.getStartDate()))).append(',')
              .append(csvCell(String.valueOf(c.getEndDate()))).append(',')
              .append(csvCell(String.valueOf(c.getIssueDate()))).append(',')
              .append(csvCell(c.getStatus().name())).append(',')
              .append(c.getScanCount()).append(',')
              .append(csvCell(buildVerifyUrl(baseUrl, c.getCertificateCode())))
              .append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public String buildVerifyUrlForCode(String code) {
        Certificate cert = certificateRepository.findByCertificateCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + code));
        return buildVerifyUrl(settingsService.resolveVerifyBaseUrl(), cert.getCertificateCode());
    }

    private String generateNextCode(String idPrefix, LocalDate refDate) {
        String yy = String.format("%02d", (refDate != null ? refDate.getYear() : LocalDate.now().getYear()) % 100);
        String key = idPrefix.toUpperCase(Locale.ROOT) + yy;
        CertificateSequence seq = sequenceRepository.findByPrefixYearForUpdate(key)
                .orElseGet(() -> sequenceRepository.save(new CertificateSequence(key, 100L)));
        long nextVal = seq.getLastValue() + 1;
        String candidate = key + String.format("%03d", nextVal);
        while (certificateRepository.existsByCertificateCodeIgnoreCase(candidate)) {
            nextVal++;
            candidate = key + String.format("%03d", nextVal);
        }
        seq.setLastValue(nextVal);
        sequenceRepository.save(seq);
        return candidate;
    }

    private Certificate findEntity(Long id) {
        return certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + id));
    }

    private Specification<Certificate> buildSpec(String query, Long categoryId, String categoryCode, CertificateStatus status, StudentType studentType) {
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (categoryCode != null && !categoryCode.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("category").get("code")), categoryCode.trim().toUpperCase(Locale.ROOT)));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (studentType != null) {
                predicates.add(cb.equal(root.get("studentType"), studentType));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("studentName")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("rollNumber"), "")), pattern),
                        cb.like(cb.lower(root.get("certificateCode")), pattern),
                        cb.like(cb.lower(root.get("programTitle")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("institution"), "")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("projectTitle"), "")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private CertificateResponse toResponse(Certificate c, OrganizationSettings settings, String baseUrl) {
        return new CertificateResponse(
                c.getId(),
                c.getCertificateCode(),
                c.getVerificationToken(),
                buildVerifyUrl(baseUrl, c.getCertificateCode()),
                "/api/certificates/" + c.getCertificateCode() + "/qr",
                c.getCategory().getId(),
                c.getCategory().getCode(),
                c.getCategory().getName(),
                c.getCategory().getCertificateHeading(),
                resolveCompletionPhrase(c),
                c.getCategory().getAccentColor(),
                c.getStudentName(),
                c.getRollNumber(),
                c.getStudentEmail(),
                c.getPhone(),
                c.getInstitution(),
                c.getStudentType(),
                c.getDepartment(),
                c.getProgramTitle(),
                c.getShortProgramName(),
                c.getProjectTitle(),
                c.getMentorName(),
                c.getDurationLabel(),
                c.getGrade(),
                c.getStartDate(),
                c.getEndDate(),
                c.getIssueDate(),
                resolveDescription(c, settings),
                c.getDescriptionOverride(),
                c.getStatus(),
                c.getRevokedReason(),
                c.getRevokedAt(),
                c.getScanCount(),
                c.getLastVerifiedAt(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }

    private static final Pattern DURATION_PLACEHOLDER = Pattern.compile("\\{duration\\}", Pattern.CASE_INSENSITIVE);

    public String resolveCompletionPhrase(Certificate c) {
        String phrase = c.getCategory().getCompletionPhrase();
        if (phrase == null) {
            return "";
        }
        String duration = c.getDurationLabel() != null ? c.getDurationLabel().trim().toUpperCase() : "";
        return DURATION_PLACEHOLDER
                .matcher(phrase)
                .replaceAll(Matcher.quoteReplacement(duration))
                .replaceAll("\\s{2,}", " ")
                .trim();
    }

    public String resolveDescription(Certificate c, OrganizationSettings settings) {
        if (c.getDescriptionOverride() != null && !c.getDescriptionOverride().isBlank()) {
            return c.getDescriptionOverride().trim();
        }
        String programName = (c.getShortProgramName() != null && !c.getShortProgramName().isBlank())
                ? c.getShortProgramName().trim()
                : c.getProgramTitle().trim();
        String template = c.getCategory().getDescriptionTemplate();
        return template
                .replace("{programName}", programName)
                .replace("{programTitle}", c.getProgramTitle().trim())
                .replace("{organizationName}", settings.getOrganizationName())
                .replace("{studentName}", c.getStudentName().trim())
                .replace("{duration}", c.getDurationLabel() != null ? c.getDurationLabel().trim() : "")
                .replace("{categoryName}", c.getCategory().getName())
                .replace("{grade}", c.getGrade() != null ? c.getGrade().trim() : "")
                .replace("{projectName}", c.getProjectTitle() != null ? c.getProjectTitle().trim() : programName)
                .replaceAll("\\.{2,}", ".");
    }

    private static String buildVerifyUrl(String baseUrl, String code) {
        return baseUrl + "/verify/" + code;
    }

    private static void validateDates(LocalDate start, LocalDate end) {
        if (start != null && end != null && end.isBefore(start)) {
            throw new BadRequestException("End date cannot be earlier than start date.");
        }
    }

    private static String csvCell(String raw) {
        if (raw == null) return "\"\"";
        String value = raw;
        if (!value.isEmpty()) {
            char first = value.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                value = "'" + value;
            }
        }
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private static String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String trimUpperOrNull(String value) {
        String trimmed = trimOrNull(value);
        return trimmed == null ? null : trimmed.toUpperCase(Locale.ROOT);
    }

    private static String truncate(String value, int maxLen) {
        if (value == null) return null;
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }
}
