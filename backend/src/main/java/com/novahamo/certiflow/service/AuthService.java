package com.novahamo.certiflow.service;

import com.novahamo.certiflow.dto.AuthDtos.AuthUserResponse;
import com.novahamo.certiflow.entity.AdminUser;
import com.novahamo.certiflow.entity.UserSession;
import com.novahamo.certiflow.exception.BadRequestException;
import com.novahamo.certiflow.exception.UnauthorizedException;
import com.novahamo.certiflow.repository.AdminUserRepository;
import com.novahamo.certiflow.repository.UserSessionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    public record IssuedSession(String rawToken, AuthUserResponse user, LocalDateTime expiresAt, Duration maxAge) {}

    private final AdminUserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final PasswordHasher passwordHasher;
    private final long sessionHours;

    public AuthService(
            AdminUserRepository userRepository,
            UserSessionRepository sessionRepository,
            PasswordHasher passwordHasher,
            @Value("${app.auth.session-hours:24}") long sessionHours) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordHasher = passwordHasher;
        this.sessionHours = Math.max(1, sessionHours);
    }

    @Transactional
    public IssuedSession login(String username, String password) {
        String cleanUsername = username == null ? "" : username.trim();
        AdminUser user = userRepository.findByUsernameIgnoreCase(cleanUsername)
                .filter(AdminUser::isActive)
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password."));

        if (!passwordHasher.matches(password, user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid username or password.");
        }

        LocalDateTime now = LocalDateTime.now();
        sessionRepository.deleteExpired(now);

        Duration maxAge = Duration.ofHours(sessionHours);
        LocalDateTime expiresAt = now.plus(maxAge);
        String rawToken = passwordHasher.generateSessionToken();
        String tokenHash = passwordHasher.sha256Hex(rawToken);
        sessionRepository.save(new UserSession(tokenHash, user, expiresAt));

        return new IssuedSession(rawToken, toResponse(user), expiresAt, maxAge);
    }

    @Transactional
    public Optional<AuthUserResponse> authenticate(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return Optional.empty();
        }
        String tokenHash = passwordHasher.sha256Hex(rawToken.trim());
        Optional<UserSession> sessionOpt = sessionRepository.findById(tokenHash);
        if (sessionOpt.isEmpty()) {
            return Optional.empty();
        }
        UserSession session = sessionOpt.get();
        if (session.getExpiresAt().isBefore(LocalDateTime.now()) || !session.getUser().isActive()) {
            sessionRepository.delete(session);
            return Optional.empty();
        }
        return Optional.of(toResponse(session.getUser()));
    }

    @Transactional
    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        String tokenHash = passwordHasher.sha256Hex(rawToken.trim());
        sessionRepository.deleteById(tokenHash);
    }

    @Transactional
    public void changePassword(Long userId, String currentRawToken, String currentPassword, String newPassword) {
        AdminUser user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Session is no longer valid."));

        if (!passwordHasher.matches(currentPassword, user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (newPassword.equals(currentPassword)) {
            throw new BadRequestException("New password must be different from the current password.");
        }

        user.setPasswordHash(passwordHasher.hash(newPassword));
        userRepository.save(user);

        if (currentRawToken != null && !currentRawToken.isBlank()) {
            sessionRepository.deleteOtherSessionsForUser(user.getId(), passwordHasher.sha256Hex(currentRawToken.trim()));
        }
    }

    @Transactional
    public void bootstrapDefaultAdmin(String username, String password, String fullName, String email) {
        if (userRepository.count() > 0) {
            return;
        }
        AdminUser admin = new AdminUser();
        admin.setUsername(username.trim());
        admin.setFullName(fullName.trim());
        admin.setEmail(email == null || email.isBlank() ? null : email.trim());
        admin.setRole("ADMIN");
        admin.setPasswordHash(passwordHasher.hash(password));
        admin.setActive(true);
        userRepository.save(admin);
    }

    private static AuthUserResponse toResponse(AdminUser user) {
        return new AuthUserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
