package com.myfinance.security;

public record AuthenticatedUser(Long userId, String email, String name) {}
