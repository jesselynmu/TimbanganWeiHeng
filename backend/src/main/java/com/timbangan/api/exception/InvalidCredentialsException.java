package com.timbangan.api.exception;

/** Username atau password salah, atau akun nonaktif. Pesan sengaja dibuat generik. */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Username atau password salah");
    }
}