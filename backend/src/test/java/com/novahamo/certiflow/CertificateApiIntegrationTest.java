package com.novahamo.certiflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.novahamo.certiflow.config.AuthFilter;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CertificateApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private Cookie loginAs(String username, String password) throws Exception {
        String body = """
                { "username": "%s", "password": "%s" }
                """.formatted(username, password);
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value(username))
                .andReturn();
        Cookie cookie = result.getResponse().getCookie(AuthFilter.SESSION_COOKIE);
        assertThat(cookie).isNotNull();
        return cookie;
    }

    @Test
    void healthAndSeededCategoriesWork() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isUnauthorized());

        Cookie session = loginAs("admin", "Admin@123");

        mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void loginLogoutAndProtectedEndpointsEnforceAuth() throws Exception {
        mockMvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/settings"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/public/settings"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "username": "admin", "password": "wrong-password" }
                                """))
                .andExpect(status().isUnauthorized());

        Cookie session = loginAs("admin", "Admin@123");

        mockMvc.perform(get("/api/auth/me").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.role").value("ADMIN"));

        mockMvc.perform(post("/api/auth/logout").cookie(session))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me").cookie(session))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void changePasswordUpdatesCredentialsAndValidatesCurrent() throws Exception {
        Cookie session = loginAs("admin", "Admin@123");

        mockMvc.perform(post("/api/auth/change-password")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "currentPassword": "incorrect", "newPassword": "NewPassword@1" }
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/change-password")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "currentPassword": "Admin@123", "newPassword": "NewPassword@1" }
                                """))
                .andExpect(status().isNoContent());

        try {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    { "username": "admin", "password": "Admin@123" }
                                    """))
                    .andExpect(status().isUnauthorized());

            Cookie newSession = loginAs("admin", "NewPassword@1");
            mockMvc.perform(get("/api/auth/me").cookie(newSession))
                    .andExpect(status().isOk());
        } finally {
            mockMvc.perform(post("/api/auth/change-password")
                            .cookie(session)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    { "currentPassword": "NewPassword@1", "newPassword": "Admin@123" }
                                    """))
                    .andExpect(status().isNoContent());
        }
    }

    @Test
    void issueCertificateGenerateQrAndVerifyPublicly() throws Exception {
        Cookie session = loginAs("admin", "Admin@123");

        String categoriesJson = mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long internshipId = objectMapper.readTree(categoriesJson).get(0).get("id").asLong();

        String payload = """
                {
                  "categoryId": %d,
                  "studentName": "ANANYA SHARMA",
                  "rollNumber": "24AK1A0599",
                  "institution": "AITS TIRUPATI",
                  "programTitle": "SPRING BOOT & REACT INTERNSHIP",
                  "durationLabel": "8 Weeks",
                  "grade": "A+",
                  "startDate": "2026-10-01",
                  "endDate": "2026-11-26"
                }
                """.formatted(internshipId);

        MvcResult created = mockMvc.perform(post("/api/certificates")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.certificateCode").exists())
                .andExpect(jsonPath("$.categoryCode").value("INTERNSHIP"))
                .andReturn();

        JsonNode cert = objectMapper.readTree(created.getResponse().getContentAsString());
        String code = cert.get("certificateCode").asText();

        // Public endpoints work without session cookie
        byte[] qrBytes = mockMvc.perform(get("/api/certificates/{code}/qr", code))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(header().exists("X-Verify-Url"))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(qrBytes.length).isGreaterThan(200);

        mockMvc.perform(get("/api/public/verify/{code}", code))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.studentName").value("ANANYA SHARMA"))
                .andExpect(jsonPath("$.studentType").value("INSIDE_INSTITUTE"))
                .andExpect(jsonPath("$.scanCount").value(1));
    }

    @Test
    void outsideInstituteCertificateWithoutInstitutionWorks() throws Exception {
        Cookie session = loginAs("admin", "Admin@123");

        String categoriesJson = mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long courseId = objectMapper.readTree(categoriesJson).get(1).get("id").asLong();

        String payload = """
                {
                  "categoryId": %d,
                  "studentType": "OUTSIDE_INSTITUTE",
                  "studentName": "ROHAN VERMA",
                  "programTitle": "POSTGRESQL & SPRING BOOT MASTERY",
                  "startDate": "2026-11-01",
                  "endDate": "2026-12-10"
                }
                """.formatted(courseId);

        MvcResult created = mockMvc.perform(post("/api/certificates")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentType").value("OUTSIDE_INSTITUTE"))
                .andExpect(jsonPath("$.institution").isEmpty())
                .andReturn();

        String code = objectMapper.readTree(created.getResponse().getContentAsString())
                .get("certificateCode").asText();

        mockMvc.perform(get("/api/certificates").cookie(session).param("studentType", "OUTSIDE_INSTITUTE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].certificateCode").value(code));

        mockMvc.perform(get("/api/dashboard/stats").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.outsideInstituteCount").value(1));
    }

    @Test
    void bulkIssueUsesRowInstitutionWithBatchFallback() throws Exception {
        Cookie session = loginAs("admin", "Admin@123");

        String categoriesJson = mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long workshopId = objectMapper.readTree(categoriesJson).get(3).get("id").asLong();

        String payload = """
                {
                  "categoryId": %d,
                  "studentType": "INSIDE_INSTITUTE",
                  "institution": "DEFAULT BATCH COLLEGE",
                  "programTitle": "AI WORKSHOP",
                  "startDate": "2026-12-01",
                  "endDate": "2026-12-05",
                  "students": [
                    {
                      "studentName": "STUDENT ONE",
                      "institution": "CUSTOM ROW UNIVERSITY"
                    },
                    {
                      "studentName": "STUDENT TWO"
                    }
                  ]
                }
                """.formatted(workshopId);

        mockMvc.perform(post("/api/certificates/bulk")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalIssued").value(2))
                .andExpect(jsonPath("$.certificates[0].institution").value("CUSTOM ROW UNIVERSITY"))
                .andExpect(jsonPath("$.certificates[1].institution").value("DEFAULT BATCH COLLEGE"));
    }

    @Test
    void workshopCompletionPhraseUsesDynamicDuration() throws Exception {
        Cookie session = loginAs("admin", "Admin@123");

        String categoriesJson = mockMvc.perform(get("/api/categories").cookie(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long workshopId = objectMapper.readTree(categoriesJson).get(3).get("id").asLong();

        String payload = """
                {
                  "categoryId": %d,
                  "studentType": "INSIDE_INSTITUTE",
                  "institution": "SREE VENKATESWARA COLLEGE OF ENGINEERING",
                  "programTitle": "ENGLISH COMMUNICATION WORKSHOP",
                  "durationLabel": "Three Days",
                  "startDate": "2026-12-14",
                  "endDate": "2026-12-16",
                  "students": [
                    {
                      "studentName": "TEST STUDENT"
                    }
                  ]
                }
                """.formatted(workshopId);

        MvcResult result = mockMvc.perform(post("/api/certificates/bulk")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.certificates[0].completionPhrase").value("FOR SUCCESSFULLY PARTICIPATING THREE DAYS WORKSHOP ON"))
                .andReturn();

        String code = objectMapper.readTree(result.getResponse().getContentAsString())
                .get("certificates").get(0).get("certificateCode").asText();

        mockMvc.perform(get("/api/public/verify/{code}", code))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completionPhrase").value("FOR SUCCESSFULLY PARTICIPATING THREE DAYS WORKSHOP ON"));

        // Blank duration collapses cleanly without double spaces
        String blankPayload = """
                {
                  "categoryId": %d,
                  "studentName": "BLANK DURATION STUDENT",
                  "programTitle": "ENGLISH COMMUNICATION WORKSHOP",
                  "durationLabel": "",
                  "startDate": "2026-12-14",
                  "endDate": "2026-12-16"
                }
                """.formatted(workshopId);

        mockMvc.perform(post("/api/certificates")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(blankPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.completionPhrase").value("FOR SUCCESSFULLY PARTICIPATING WORKSHOP ON"));
    }
}
