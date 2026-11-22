package com.esg.platform.service;

import com.esg.platform.config.AuthUser;
import com.esg.platform.dto.CompanyProfileRequest;
import com.esg.platform.dto.CompanyResponse;
import com.esg.platform.model.Company;
import com.esg.platform.model.CompanyLogo;
import com.esg.platform.repository.CompanyLogoRepository;
import com.esg.platform.repository.CompanyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class CompanyService {

    private static final long MAX_LOGO_BYTES = 2L * 1024 * 1024;

    private final CompanyRepository companyRepository;
    private final CompanyLogoRepository logoRepository;

    public CompanyService(CompanyRepository companyRepository, CompanyLogoRepository logoRepository) {
        this.companyRepository = companyRepository;
        this.logoRepository = logoRepository;
    }

    @Transactional(readOnly = true)
    public CompanyResponse get(AuthUser user) {
        return toResponse(findCompany(user));
    }

    @Transactional
    public CompanyResponse update(AuthUser user, CompanyProfileRequest req) {
        Company c = findCompany(user);
        c.setName(req.name().trim());
        c.setRegistrationNumber(req.registrationNumber().trim());
        c.setSector(req.sector().trim());
        c.setSize(req.size());
        c.setCountry(req.country().trim());
        c.setCity(req.city().trim());
        c.setAddress(req.address().trim());
        c.setPhone(req.phone().trim());
        c.setWebsite(blankToNull(req.website()));
        c.setFoundedYear(req.foundedYear());
        c.setEmployeeCount(req.employeeCount());
        c.setDescription(blankToNull(req.description()));
        return toResponse(companyRepository.save(c));
    }

    @Transactional
    public void saveLogo(AuthUser user, MultipartFile file) {
        Company c = findCompany(user);
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "LOGO_INVALID", "Aucun fichier reçu");
        }
        if (file.getSize() > MAX_LOGO_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "LOGO_TOO_LARGE",
                    "Le fichier est trop volumineux (2 Mo maximum)");
        }
        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "LOGO_INVALID", "Fichier illisible");
        }
        String contentType = detectImageType(data);
        if (contentType == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "LOGO_INVALID",
                    "Format non accepté : utilisez une image PNG, JPEG ou WebP");
        }
        logoRepository.save(new CompanyLogo(c.getId(), contentType, data));
    }

    @Transactional(readOnly = true)
    public CompanyLogo getLogo(AuthUser user) {
        Company c = findCompany(user);
        return logoRepository.findById(c.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LOGO_NOT_FOUND", "Aucun logo"));
    }

    @Transactional
    public void deleteLogo(AuthUser user) {
        Company c = findCompany(user);
        if (logoRepository.existsById(c.getId())) {
            logoRepository.deleteById(c.getId());
        }
    }

    // ------------------------------------------------------------------

    private Company findCompany(AuthUser user) {
        if (user.companyId() == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NO_COMPANY", "Ce compte n'est rattaché à aucune entreprise");
        }
        return companyRepository.findById(user.companyId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NO_COMPANY", "Entreprise introuvable"));
    }

    private CompanyResponse toResponse(Company c) {
        return new CompanyResponse(c.getId(), c.getName(), c.getRegistrationNumber(), c.getSector(),
                c.getSize().name(), c.getCountry(), c.getCity(), c.getAddress(), c.getPhone(), c.getWebsite(),
                c.getFoundedYear(), c.getEmployeeCount(), c.getDescription(),
                logoRepository.existsById(c.getId()), c.isProfileComplete());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    /** On reconnaît le vrai type à partir des premiers octets (le nom ou le type annoncé par le navigateur ne suffisent pas). */
    private static String detectImageType(byte[] d) {
        if (d.length >= 8 && (d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G') {
            return "image/png";
        }
        if (d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (d.length >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') {
            return "image/webp";
        }
        return null;
    }
}
