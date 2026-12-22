package com.novahamo.certiflow.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.novahamo.certiflow.dto.AuthDtos.AuthUserResponse;
import com.novahamo.certiflow.service.AuthService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Component
public class AuthFilter extends OncePerRequestFilter {

    public static final String SESSION_COOKIE = "certinova_session";
    public static final String AUTH_USER_ATTR = "certinova.auth.user";
    public static final String AUTH_TOKEN_ATTR = "certinova.auth.token";

    private static final Pattern PUBLIC_QR_PATH = Pattern.compile("^/api/certificates/[^/]+/qr$");

    private final AuthService authService;
    private final ObjectMapper objectMapper;

    public AuthFilter(AuthService authService, ObjectMapper objectMapper) {
        this.authService = authService;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String contextPath = request.getContextPath();
        String uri = request.getRequestURI();
        String path = (contextPath != null && !contextPath.isEmpty() && uri.startsWith(contextPath))
                ? uri.substring(contextPath.length())
                : uri;

        if (!path.startsWith("/api/") || "OPTIONS".equalsIgnoreCase(request.getMethod()) || isPublicPath(request.getMethod(), path)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = extractToken(request);
        Optional<AuthUserResponse> userOpt = authService.authenticate(token);
        if (userOpt.isEmpty()) {
            writeUnauthorized(response);
            return;
        }

        request.setAttribute(AUTH_USER_ATTR, userOpt.get());
        request.setAttribute(AUTH_TOKEN_ATTR, token);
        filterChain.doFilter(request, response);
    }

    public static String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            String candidate = authHeader.substring(7).trim();
            if (!candidate.isEmpty()) {
                return candidate;
            }
        }
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (SESSION_COOKIE.equals(cookie.getName())) {
                    String value = cookie.getValue();
                    if (value != null && !value.isBlank()) {
                        return value.trim();
                    }
                }
            }
        }
        return null;
    }

    private static boolean isPublicPath(String method, String path) {
        if ("GET".equalsIgnoreCase(method)) {
            if ("/api/health".equals(path) || path.startsWith("/api/public/") || PUBLIC_QR_PATH.matcher(path).matches()) {
                return true;
            }
        }
        return "POST".equalsIgnoreCase(method) && ("/api/auth/login".equals(path) || "/api/auth/logout".equals(path));
    }

    private void writeUnauthorized(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("status", HttpStatus.UNAUTHORIZED.value());
        body.put("error", HttpStatus.UNAUTHORIZED.getReasonPhrase());
        body.put("message", "Authentication required. Please sign in.");
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
