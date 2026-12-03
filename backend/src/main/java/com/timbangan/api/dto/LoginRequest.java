package com.timbangan.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "Username wajib diisi") @Size(max = 50) String username,
        @NotBlank(message = "Password wajib diisi") @Size(max = 200) String password) {
}