package com.novahamo.certiflow.config;

import com.novahamo.certiflow.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class AuthBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AuthBootstrapRunner.class);

    private final AuthService authService;
    private final String defaultUsername;
    private final String defaultPassword;
    private final String defaultFullName;
    private final String defaultEmail;

    public AuthBootstrapRunner(
            AuthService authService,
            @Value("${app.auth.default-username:admin}") String defaultUsername,
            @Value("${app.auth.default-password:Admin@123}") String defaultPassword,
            @Value("${app.auth.default-full-name:S. Haritha}") String defaultFullName,
            @Value("${app.auth.default-email:admin@novahamo.local}") String defaultEmail) {
        this.authService = authService;
        this.defaultUsername = defaultUsername;
        this.defaultPassword = defaultPassword;
        this.defaultFullName = defaultFullName;
        this.defaultEmail = defaultEmail;
    }

    @Override
    public void run(ApplicationArguments args) {
        authService.bootstrapDefaultAdmin(defaultUsername, defaultPassword, defaultFullName, defaultEmail);
        log.info("Authentication ready (default bootstrap username: '{}').", defaultUsername);
    }
}
