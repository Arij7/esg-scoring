package com.esg.platform.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "indicators")
public class Indicator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", nullable = false, unique = true, length = 40)
    private String code;

    @Column(name = "label", nullable = false, length = 200)
    private String label;

    @Enumerated(EnumType.STRING)
    @Column(name = "pillar", nullable = false, length = 1)
    private Pillar pillar;

    @Column(name = "unit", nullable = false, length = 40)
    private String unit;

    @Enumerated(EnumType.STRING)
    @Column(name = "direction", nullable = false, length = 20)
    private ScoringDirection direction;

    @Column(name = "min_threshold", nullable = false, precision = 12, scale = 3)
    private BigDecimal minThreshold;

    @Column(name = "max_threshold", nullable = false, precision = 12, scale = 3)
    private BigDecimal maxThreshold;

    @Column(name = "weight", nullable = false, precision = 5, scale = 3)
    private BigDecimal weight = BigDecimal.ONE;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public Pillar getPillar() { return pillar; }
    public void setPillar(Pillar pillar) { this.pillar = pillar; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public ScoringDirection getDirection() { return direction; }
    public void setDirection(ScoringDirection direction) { this.direction = direction; }
    public BigDecimal getMinThreshold() { return minThreshold; }
    public void setMinThreshold(BigDecimal minThreshold) { this.minThreshold = minThreshold; }
    public BigDecimal getMaxThreshold() { return maxThreshold; }
    public void setMaxThreshold(BigDecimal maxThreshold) { this.maxThreshold = maxThreshold; }
    public BigDecimal getWeight() { return weight; }
    public void setWeight(BigDecimal weight) { this.weight = weight; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
