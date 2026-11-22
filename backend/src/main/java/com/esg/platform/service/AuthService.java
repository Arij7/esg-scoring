package com.esg.platform.service;

import com.esg.platform.config.JwtService;
import com.esg.platform.dto.*;
import com.esg.platform.model.Company;
import com.esg.platform.model.Role;
import com.esg.platform.model.User;
import com.esg.platform.repository.CompanyLogoRepository;
import com.esg.platform.repository.CompanyRepository;
import com.esg.platform.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CompanyLogoRepository logoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpService otpService;

    public AuthService(UserRepository userRepository, CompanyRepository companyRepository,
                       CompanyLogoRepository logoRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, OtpService otpService) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.logoRepository = logoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.otpService = otpService;
    }

    /** Inscription : crée l'entreprise et le compte (non vérifié) puis envoie le code OTP. Aucun jeton n'est délivré. */
    @Transactional
    public PendingVerification register(RegisterRequest req) {
        String email = normalize(req.email());
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            if (!existing.get().isEmailVerified()) {
                throw new ApiException(HttpStatus.FORBIDDEN, "EMAIL_NOT_VERIFIED",
                        "Cet email est en attente de vérification");
            }
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "Cet email est déjà utilisé");
        }

        Company company = new Company();
        company.setName(req.companyName().trim());
        company.setSector(req.sector().trim());
        company.setSize(req.size());
        company.setCountry(req.country().trim());
        company.setEmployeeCount(req.employeeCount());
        company = companyRepository.save(company);

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setFullName(req.fullName().trim());
        user.setRole(Role.COMPANY_USER);
        user.setCompany(company);
        user.setEmailVerified(false);
        otpService.issue(user);
        userRepository.save(user);

        return new PendingVerification(email);
    }

    /** Vérifie le code OTP, active le compte et connecte l'utilisateur. */
    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse verifyOtp(VerifyOtpRequest req) {
        User user = userRepository.findByEmail(normalize(req.email()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "OTP_INVALID", "Code incorrect"));
        otpService.verify(user, req.code());
        user.setEmailVerified(true);
        otpService.clear(user);
        return toResponse(user);
    }

    /** Renvoie un code. Réponse identique si l'email est inconnu ou déjà vérifié (pas de fuite d'information). */
    @Transactional
    public void resendOtp(ResendOtpRequest req) {
        Optional<User> found = userRepository.findByEmail(normalize(req.email()));
        if (found.isEmpty() || found.get().isEmailVerified()) {
            return;
        }
        User user = found.get();
        if (otpService.isOnCooldown(user)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "OTP_COOLDOWN",
                    "Patientez quelques secondes avant de demander un nouveau code");
        }
        otpService.issue(user);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(normalize(req.email()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                        "Email ou mot de passe incorrect"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect");
        }
        if (!user.isEmailVerified()) {
            if (!otpService.isOnCooldown(user)) {
                otpService.issue(user);
            }
            throw new ApiException(HttpStatus.FORBIDDEN, "EMAIL_NOT_VERIFIED",
                    "Votre email n'est pas encore vérifié. Un code vous a été envoyé.");
        }
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public UserInfo me(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Utilisateur introuvable"));
        return toInfo(user);
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase();
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user), toInfo(user));
    }

    private UserInfo toInfo(User user) {
        Company c = user.getCompany();
        if (c == null) {
            return new UserInfo(user.getId(), user.getEmail(), user.getFullName(), user.getRole().name(),
                    null, null, true, false);
        }
        return new UserInfo(user.getId(), user.getEmail(), user.getFullName(), user.getRole().name(),
                c.getId(), c.getName(), c.isProfileComplete(), logoRepository.existsById(c.getId()));
    }
}
