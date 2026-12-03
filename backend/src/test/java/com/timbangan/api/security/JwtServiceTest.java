package com.timbangan.api.security;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private static final String SECRET = "0123456789-0123456789-0123456789-ab";

    @Test
    void generatedTokenCanBeParsed() {
        JwtService service = new JwtService(SECRET, 24);
        JwtService.IssuedToken issued = service.generate("petugas1");

        assertEquals(Optional.of("petugas1"), service.extractUsername(issued.token()));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService service = new JwtService(SECRET, 24);
        String token = service.generate("petugas1").token();

        assertTrue(service.extractUsername(token + "x").isEmpty());
    }

    @Test
    void tokenSignedWithOtherSecretIsRejected() {
        String token = new JwtService(SECRET, 24).generate("petugas1").token();
        JwtService other = new JwtService("ZZZZZZZZZZ-ZZZZZZZZZZ-ZZZZZZZZZZ-zz", 24);

        assertTrue(other.extractUsername(token).isEmpty());
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService service = new JwtService(SECRET, -1);
        String token = service.generate("petugas1").token();

        assertTrue(service.extractUsername(token).isEmpty());
    }
}