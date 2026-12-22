package com.novahamo.certiflow.repository;

import com.novahamo.certiflow.entity.VerificationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VerificationLogRepository extends JpaRepository<VerificationLog, Long> {
    List<VerificationLog> findTop10ByOrderByVerifiedAtDesc();
}
