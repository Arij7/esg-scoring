package com.esg.platform.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "companies")
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "sector", nullable = false, length = 100)
    private String sector;

    @Enumerated(EnumType.STRING)
    @Column(name = "size", nullable = false, length = 10)
    private CompanySize size;

    @Column(name = "country", nullable = false, length = 60)
    private String country;

    @Column(name = "employee_count", nullable = false)
    private Integer employeeCount;

    @Column(name = "registration_number", length = 50)
    private String registrationNumber;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "address", length = 255)
    private String address;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "website", length = 200)
    private String website;

    @Column(name = "founded_year")
    private Integer foundedYear;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    /** Profil complet : toutes les informations obligatoires sont renseignées (le logo et le site web restent facultatifs). */
    public boolean isProfileComplete() {
        return notBlank(name) && notBlank(sector) && size != null && notBlank(country)
                && employeeCount != null && notBlank(registrationNumber) && notBlank(city)
                && notBlank(address) && notBlank(phone) && foundedYear != null;
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSector() { return sector; }
    public void setSector(String sector) { this.sector = sector; }
    public CompanySize getSize() { return size; }
    public void setSize(CompanySize size) { this.size = size; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public Integer getEmployeeCount() { return employeeCount; }
    public void setEmployeeCount(Integer employeeCount) { this.employeeCount = employeeCount; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public Integer getFoundedYear() { return foundedYear; }
    public void setFoundedYear(Integer foundedYear) { this.foundedYear = foundedYear; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
