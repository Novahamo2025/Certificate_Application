package com.novahamo.certiflow.repository;

import com.novahamo.certiflow.entity.Certificate;
import com.novahamo.certiflow.entity.CertificateStatus;
import com.novahamo.certiflow.entity.StudentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CertificateRepository extends JpaRepository<Certificate, Long>, JpaSpecificationExecutor<Certificate> {

    Optional<Certificate> findByCertificateCodeIgnoreCase(String certificateCode);

    Optional<Certificate> findByVerificationToken(String verificationToken);

    boolean existsByCertificateCodeIgnoreCase(String certificateCode);

    long countByStatus(CertificateStatus status);

    long countByStudentType(StudentType studentType);

    long countByCategoryId(Long categoryId);

    @Query("SELECT COALESCE(SUM(c.scanCount), 0) FROM Certificate c")
    long sumTotalScans();

    List<Certificate> findTop6ByOrderByCreatedAtDesc();
}
