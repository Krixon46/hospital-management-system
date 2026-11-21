package com.hospital.backend.security;

import com.hospital.backend.service.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(CustomUserDetailsService userDetailsService) {
        this.userDetailsService = userDetailsService;
    }

    // Password encryption
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Allow the React (Vite) frontend on localhost:5173 to reach the API
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // Connect our UserDetailsService with Spring Security
    @Bean
    public DaoAuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder());

        return provider;
    }

    // Authentication manager
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }

    // Authorization rules
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                // Apply our CORS config so the React app can connect
                .cors(Customizer.withDefaults())

                .authorizeHttpRequests(auth -> auth

                        // Login is accessible without logging in
                        .requestMatchers("/api/auth/**")
                        .permitAll()

                        // Public homepage endpoints (search, services)
                        .requestMatchers("/api/public/**")
                        .permitAll()

                        // Uploaded files (profile pics, signatures)
                        .requestMatchers("/uploads/**")
                        .permitAll()

                        // Admin access
                        .requestMatchers("/api/admin/**")
                        .hasRole("ADMIN")

                        // Doctor access
                        .requestMatchers("/api/doctor/**")
                        .hasRole("DOCTOR")

                        // Patient access
                        .requestMatchers("/api/patient/**")
                        .hasRole("PATIENT")

                        // Receptionist access
                        .requestMatchers("/api/receptionist/**")
                        .hasAnyRole("RECEPTIONIST", "ADMIN")

                        // Medicines list is also readable by Doctors (for prescription dropdown) and Admin
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/inventory/medicines")
                        .hasAnyRole("INVENTORY_MANAGER", "DOCTOR", "ADMIN")

                        // Inventory Manager access
                        .requestMatchers("/api/inventory/**")
                        .hasAnyRole("INVENTORY_MANAGER", "ADMIN")

                        // Everything else requires authentication
                        .anyRequest()
                        .authenticated()
                )

                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler(
                                (request, response, authentication) ->
                                        response.setStatus(200)
                        )
                );

        return http.build();
    }
}