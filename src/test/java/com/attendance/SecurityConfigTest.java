package com.attendance;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;

class SecurityConfigTest {

    @Test
    void allowsLiveServerOriginsButRejectsUnlistedOrigins() {
        SecurityConfig securityConfig = new SecurityConfig();
        CorsConfiguration configuration = securityConfig.corsConfigurationSource(List.of(
                "http://127.0.0.1:5500",
                "http://127.0.0.1:5501"))
                .getCorsConfiguration(new MockHttpServletRequest("GET", "/api/health"));

        assertTrue(configuration.checkOrigin("http://127.0.0.1:5501") != null);
        assertNull(configuration.checkOrigin("http://untrusted.example"));
    }
}
