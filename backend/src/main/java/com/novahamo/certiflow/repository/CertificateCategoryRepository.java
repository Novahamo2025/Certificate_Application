package com.novahamo.certiflow.repository;

import com.novahamo.certiflow.entity.CertificateCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CertificateCategoryRepository extends JpaRepository<CertificateCategory, Long> {
    List<CertificateCategory> findAllByOrderByDisplayOrderAscIdAsc();
    List<CertificateCategory> findByActiveTrueOrderByDisplayOrderAscIdAsc();
    Optional<CertificateCategory> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
}
