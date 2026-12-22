package com.novahamo.certiflow.repository;

import com.novahamo.certiflow.entity.CertificateSequence;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CertificateSequenceRepository extends JpaRepository<CertificateSequence, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM CertificateSequence s WHERE s.prefixYear = :prefixYear")
    Optional<CertificateSequence> findByPrefixYearForUpdate(@Param("prefixYear") String prefixYear);
}
