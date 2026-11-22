package com.esg.platform.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "methodologies")
public class Methodology {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "version", nullable = false, unique = true, length = 20)
    private String version;

    @Column(name = "weight_e", nullable = false, precision = 4, scale = 3)
    private BigDecimal weightE;

    @Column(name = "weight_s", nullable = false, precision = 4, scale = 3)
    private BigDecimal weightS;

    @Column(name = "weight_g", nullable = false, precision = 4, scale = 3)
    private BigDecimal weightG;

    @Column(name = "active", nullable = false)
    private boolean active;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public BigDecimal getWeightE() { return weightE; }
    public void setWeightE(BigDecimal weightE) { this.weightE = weightE; }
    public BigDecimal getWeightS() { return weightS; }
    public void setWeightS(BigDecimal weightS) { this.weightS = weightS; }
    public BigDecimal getWeightG() { return weightG; }
    public void setWeightG(BigDecimal weightG) { this.weightG = weightG; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
