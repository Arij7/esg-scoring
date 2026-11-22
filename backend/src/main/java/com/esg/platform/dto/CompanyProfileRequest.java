package com.esg.platform.dto;

import com.esg.platform.model.CompanySize;
import jakarta.validation.constraints.*;

public record CompanyProfileRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 50) String registrationNumber,
        @NotBlank @Size(max = 100) String sector,
        @NotNull CompanySize size,
        @NotBlank @Size(max = 60) String country,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 255) String address,
        @NotBlank @Size(max = 30) String phone,
        @Pattern(regexp = "^$|^https?://.+", message = "L'adresse doit commencer par http:// ou https://")
        @Size(max = 200) String website,
        @NotNull @Min(1800) @Max(2100) Integer foundedYear,
        @NotNull @Min(1) Integer employeeCount,
        @Size(max = 2000) String description) {
}
