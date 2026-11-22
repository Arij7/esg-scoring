package com.esg.platform.dto;

public record CompanyResponse(Long id, String name, String registrationNumber, String sector, String size,
                              String country, String city, String address, String phone, String website,
                              Integer foundedYear, Integer employeeCount, String description,
                              boolean hasLogo, boolean profileComplete) {
}
