package com.esg.platform.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

/** Logo d'une entreprise (une ligne par entreprise, l'identifiant est celui de l'entreprise). */
@Entity
@Table(name = "company_logos")
public class CompanyLogo {

    @Id
    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "content_type", nullable = false, length = 50)
    private String contentType;

    @JdbcTypeCode(SqlTypes.VARBINARY)
    @Column(name = "data", nullable = false)
    private byte[] data;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected CompanyLogo() {
    }

    public CompanyLogo(Long companyId, String contentType, byte[] data) {
        this.companyId = companyId;
        this.contentType = contentType;
        this.data = data;
        this.updatedAt = LocalDateTime.now();
    }

    public Long getCompanyId() { return companyId; }
    public String getContentType() { return contentType; }
    public byte[] getData() { return data; }
}
