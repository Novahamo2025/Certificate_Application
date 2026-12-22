package com.novahamo.certiflow.repository;

import com.novahamo.certiflow.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface UserSessionRepository extends JpaRepository<UserSession, String> {

    @Modifying
    @Query("DELETE FROM UserSession s WHERE s.expiresAt < :now")
    void deleteExpired(@Param("now") LocalDateTime now);

    @Modifying
    @Query("DELETE FROM UserSession s WHERE s.user.id = :userId AND s.tokenHash <> :keepTokenHash")
    void deleteOtherSessionsForUser(@Param("userId") Long userId, @Param("keepTokenHash") String keepTokenHash);
}
