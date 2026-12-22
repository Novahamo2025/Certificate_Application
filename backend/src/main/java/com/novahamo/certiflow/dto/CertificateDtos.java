package com.novahamo.certiflow.dto;

import com.novahamo.certiflow.entity.CertificateStatus;
import com.novahamo.certiflow.entity.StudentType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CertificateDtos() {

    public record CertificateResponse(
            Long id,
            String certificateCode,
            String verificationToken,
            String verifyUrl,
            String qrImageUrl,
            Long categoryId,
            String categoryCode,
            String categoryName,
            String certificateHeading,
            String completionPhrase,
            String accentColor,
            String studentName,
            String rollNumber,
            String studentEmail,
            String phone,
            String institution,
            StudentType studentType,
            String department,
            String programTitle,
            String shortProgramName,
            String projectTitle,
            String mentorName,
            String durationLabel,
            String grade,
            LocalDate startDate,
            LocalDate endDate,
            LocalDate issueDate,
            String descriptionText,
            String descriptionOverride,
            CertificateStatus status,
            String revokedReason,
            LocalDateTime revokedAt,
            int scanCount,
            LocalDateTime lastVerifiedAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record CertificateRequest(
            @NotNull(message = "Certificate category is required")
            Long categoryId,

            @NotBlank(message = "Student name is required")
            @Size(max = 180)
            String studentName,

            @Size(max = 80)
            String rollNumber,

            @Email(message = "Please enter a valid email address")
            @Size(max = 180)
            String studentEmail,

            @Size(max = 40)
            String phone,

            @Size(max = 280)
            String institution,

            StudentType studentType,

            @Size(max = 150)
            String department,

            @NotBlank(message = "Course / Program / Workshop title is required")
            @Size(max = 240)
            String programTitle,

            @Size(max = 160)
            String shortProgramName,

            @Size(max = 240)
            String projectTitle,

            @Size(max = 150)
            String mentorName,

            @Size(max = 80)
            String durationLabel,

            @Size(max = 60)
            String grade,

            @NotNull(message = "Start date is required")
            LocalDate startDate,

            @NotNull(message = "End date is required")
            LocalDate endDate,

            LocalDate issueDate,

            String descriptionOverride,

            @Size(max = 40)
            String customCertificateCode
    ) {}

    public record BulkStudentRow(
            @NotBlank(message = "Student name is required")
            @Size(max = 180)
            String studentName,
            @Size(max = 80)
            String rollNumber,
            @Email(message = "Invalid email")
            @Size(max = 180)
            String studentEmail,
            @Size(max = 40)
            String phone,
            @Size(max = 150)
            String department,
            @Size(max = 240)
            String projectTitle,
            @Size(max = 60)
            String grade,
            StudentType studentType,
            @Size(max = 280)
            String institution
    ) {}

    public record BulkIssueRequest(
            @NotNull(message = "Category is required")
            Long categoryId,
            @Size(max = 280)
            String institution,
            StudentType studentType,
            @NotBlank(message = "Program title is required")
            @Size(max = 240)
            String programTitle,
            @Size(max = 160)
            String shortProgramName,
            @Size(max = 150)
            String mentorName,
            @Size(max = 80)
            String durationLabel,
            @NotNull(message = "Start date is required")
            LocalDate startDate,
            @NotNull(message = "End date is required")
            LocalDate endDate,
            LocalDate issueDate,
            String descriptionOverride,
            @NotEmpty(message = "Provide at least one student row")
            @Valid
            List<BulkStudentRow> students
    ) {}

    public record BulkIssueResponse(
            int totalIssued,
            List<CertificateResponse> certificates
    ) {}

    public record RevokeRequest(
            @NotBlank(message = "Please provide a reason for revocation")
            @Size(max = 500)
            String reason
    ) {}

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}

    public record PublicVerificationResponse(
            boolean valid,
            CertificateStatus status,
            String revokedReason,
            LocalDateTime revokedAt,
            String certificateCode,
            String verifyUrl,
            String qrImageUrl,
            String categoryCode,
            String categoryName,
            String certificateHeading,
            String completionPhrase,
            String accentColor,
            String studentName,
            String rollNumber,
            String institution,
            StudentType studentType,
            String department,
            String programTitle,
            String shortProgramName,
            String projectTitle,
            String mentorName,
            String durationLabel,
            String grade,
            LocalDate startDate,
            LocalDate endDate,
            LocalDate issueDate,
            String descriptionText,
            int scanCount,
            LocalDateTime lastVerifiedAt,
            SettingsDtos.PublicSettingsResponse organization
    ) {}
}
