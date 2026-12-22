package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.config.AuthFilter;
import com.novahamo.certiflow.dto.AuthDtos.AuthUserResponse;
import com.novahamo.certiflow.dto.AuthDtos.ChangePasswordRequest;
import com.novahamo.certiflow.dto.AuthDtos.LoginRequest;
import com.novahamo.certiflow.dto.AuthDtos.LoginResponse;
import com.novahamo.certiflow.exception.UnauthorizedException;
import com.novahamo.certiflow.service.AuthService;
import com.novahamo.certiflow.service.AuthService.IssuedSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final boolean secureCookie;

    public AuthController(
            AuthService authService,
            @Value("${app.auth.cookie-secure:false}") boolean secureCookie) {
        this.authService = authService;
        this.secureCookie = secureCookie;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest body) {
        IssuedSession issued = authService.login(body.username(), body.password());
        ResponseCookie cookie = ResponseCookie.from(AuthFilter.SESSION_COOKIE, issued.rawToken())
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(issued.maxAge())
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new LoginResponse(issued.user(), issued.expiresAt().toString()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        String token = AuthFilter.extractToken(request);
        authService.logout(token);
        ResponseCookie cleared = ResponseCookie.from(AuthFilter.SESSION_COOKIE, "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cleared.toString())
                .build();
    }

    @GetMapping("/me")
    public AuthUserResponse me(HttpServletRequest request) {
        AuthUserResponse user = (AuthUserResponse) request.getAttribute(AuthFilter.AUTH_USER_ATTR);
        if (user == null) {
            throw new UnauthorizedException("Authentication required. Please sign in.");
        }
        return user;
    }

    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(HttpServletRequest request, @Valid @RequestBody ChangePasswordRequest body) {
        AuthUserResponse user = (AuthUserResponse) request.getAttribute(AuthFilter.AUTH_USER_ATTR);
        if (user == null) {
            throw new UnauthorizedException("Authentication required. Please sign in.");
        }
        String token = (String) request.getAttribute(AuthFilter.AUTH_TOKEN_ATTR);
        authService.changePassword(user.id(), token, body.currentPassword(), body.newPassword());
    }
}
