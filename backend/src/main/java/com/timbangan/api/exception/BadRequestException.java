package com.timbangan.api.exception;

/** Request valid secara format tetapi melanggar aturan bisnis. Dijawab 400. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}