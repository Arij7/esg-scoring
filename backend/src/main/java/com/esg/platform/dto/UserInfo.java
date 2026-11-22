package com.esg.platform.dto;

public record UserInfo(Long id, String email, String fullName, String role, Long companyId, String companyName,
                       boolean profileComplete, boolean hasLogo) {
}
