package com.esg.platform.dto;

import com.esg.platform.model.CompanySize;
import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank @Email @Size(max = 190) String email,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Size(max = 150) String fullName,
        @NotBlank @Size(max = 150) String companyName,
        @NotBlank @Size(max = 100) String sector,
        @NotNull CompanySize size,
        @NotBlank @Size(max = 60) String country,
        @NotNull @Min(1) Integer employeeCount) {
}
