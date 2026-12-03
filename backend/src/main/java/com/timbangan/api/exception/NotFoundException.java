package com.timbangan.api.exception;

/** Data tidak ada, atau tidak boleh dilihat oleh pengguna ini. Dijawab 404. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}