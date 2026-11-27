package com.myfinance.service;

import com.myfinance.dto.AuthResponse;
import com.myfinance.dto.LoginRequest;
import com.myfinance.dto.RegisterRequest;
import com.myfinance.entity.User;
import com.myfinance.repository.UserRepository;
import com.myfinance.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest req) {
        if (req.getName() == null || req.getEmail() == null || req.getPassword() == null
                || req.getPassword().length() < 6) {
            throw new IllegalArgumentException("Name, email, and password (min 6 chars) are required");
        }
        if (userRepository.existsByEmail(req.getEmail().toLowerCase())) {
            throw new IllegalStateException("Email already registered");
        }

        String safeName = req.getName().toLowerCase().replaceAll("\\s+", ".");
        String upiId = safeName + (1000 + (int)(Math.random() * 9000)) + "@myfinance";

        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setUpiId(upiId);
        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getName());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getUpiId());
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getName());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getUpiId());
    }
}
