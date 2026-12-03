package com.timbangan.api.service;

import com.timbangan.api.dto.LoginRequest;
import com.timbangan.api.dto.LoginResponse;
import com.timbangan.api.dto.UserResponse;
import com.timbangan.api.entity.User;
import com.timbangan.api.exception.InvalidCredentialsException;
import com.timbangan.api.repository.UserRepository;
import com.timbangan.api.security.AuthUser;
import com.timbangan.api.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /**
     * Memverifikasi username dan password lalu menerbitkan token.
     *
     * @throws InvalidCredentialsException jika user tidak ada, nonaktif, atau password salah
     *                                     (satu pesan untuk semua kasus agar tidak membocorkan username)
     */
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username())
                .filter(User::isActive)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(InvalidCredentialsException::new);

        JwtService.IssuedToken issued = jwtService.generate(user.getUsername());
        return new LoginResponse(issued.token(), issued.expiresAt(), UserResponse.from(user));
    }

    /** Data akun terbaru untuk pengguna yang sedang login. */
    public UserResponse me(AuthUser authUser) {
        return userRepository.findById(authUser.id())
                .map(UserResponse::from)
                .orElseThrow(InvalidCredentialsException::new);
    }
}