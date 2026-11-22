package com.esg.platform.web;

import com.esg.platform.config.AuthUser;
import com.esg.platform.dto.CompanyProfileRequest;
import com.esg.platform.dto.CompanyResponse;
import com.esg.platform.model.CompanyLogo;
import com.esg.platform.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/company/me")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping
    public CompanyResponse get(@AuthenticationPrincipal AuthUser user) {
        return companyService.get(user);
    }

    @PutMapping
    public CompanyResponse update(@AuthenticationPrincipal AuthUser user,
                                  @Valid @RequestBody CompanyProfileRequest request) {
        return companyService.update(user, request);
    }

    @PostMapping(value = "/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void uploadLogo(@AuthenticationPrincipal AuthUser user, @RequestParam("file") MultipartFile file) {
        companyService.saveLogo(user, file);
    }

    @GetMapping("/logo")
    public ResponseEntity<byte[]> logo(@AuthenticationPrincipal AuthUser user) {
        CompanyLogo logo = companyService.getLogo(user);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(logo.getContentType()))
                .cacheControl(CacheControl.noStore())
                .body(logo.getData());
    }

    @DeleteMapping("/logo")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLogo(@AuthenticationPrincipal AuthUser user) {
        companyService.deleteLogo(user);
    }
}
