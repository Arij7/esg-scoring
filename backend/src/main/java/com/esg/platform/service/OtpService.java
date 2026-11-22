package com.esg.platform.service;

import com.esg.platform.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * Code OTP à 6 chiffres envoyé par email. Le code n'est jamais stocké en clair (hash BCrypt),
 * expire après quelques minutes et le nombre d'essais est limité.
 * Sans serveur mail configuré, le code est affiché dans la console du backend (mode développement).
 */
@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final PasswordEncoder passwordEncoder;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final long ttlMinutes;
    private final int maxAttempts;
    private final long cooldownSeconds;
    private final String from;

    public OtpService(PasswordEncoder passwordEncoder,
                      ObjectProvider<JavaMailSender> mailSenderProvider,
                      @Value("${app.otp.ttl-minutes:10}") long ttlMinutes,
                      @Value("${app.otp.max-attempts:5}") int maxAttempts,
                      @Value("${app.otp.resend-cooldown-seconds:30}") long cooldownSeconds,
                      @Value("${app.mail.from:no-reply@esg-score.local}") String from) {
        this.passwordEncoder = passwordEncoder;
        this.mailSenderProvider = mailSenderProvider;
        this.ttlMinutes = ttlMinutes;
        this.maxAttempts = maxAttempts;
        this.cooldownSeconds = cooldownSeconds;
        this.from = from;
    }

    /** Génère un nouveau code, le stocke (haché) sur l'utilisateur et l'envoie. L'appelant enregistre l'utilisateur. */
    public void issue(User user) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        user.setOtpHash(passwordEncoder.encode(code));
        user.setOtpExpiresAt(LocalDateTime.now().plusMinutes(ttlMinutes));
        user.setOtpAttempts(0);
        send(user.getEmail(), code);
    }

    /** Vrai si un code vient d'être envoyé (on évite le spam de demandes). */
    public boolean isOnCooldown(User user) {
        if (user.getOtpExpiresAt() == null) {
            return false;
        }
        LocalDateTime sentAt = user.getOtpExpiresAt().minusMinutes(ttlMinutes);
        return LocalDateTime.now().isBefore(sentAt.plusSeconds(cooldownSeconds));
    }

    /**
     * Vérifie le code saisi. Chaque essai est compté : l'appelant doit utiliser
     * @Transactional(noRollbackFor = ApiException.class) pour que le compteur soit bien enregistré.
     */
    public void verify(User user, String code) {
        if (user.getOtpHash() == null || user.getOtpExpiresAt() == null
                || LocalDateTime.now().isAfter(user.getOtpExpiresAt())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP_EXPIRED", "Le code a expiré. Demandez un nouveau code.");
        }
        if (user.getOtpAttempts() >= maxAttempts) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "OTP_TOO_MANY_ATTEMPTS",
                    "Trop d'essais. Demandez un nouveau code.");
        }
        user.setOtpAttempts(user.getOtpAttempts() + 1);
        if (!passwordEncoder.matches(code, user.getOtpHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP_INVALID", "Code incorrect");
        }
    }

    public void clear(User user) {
        user.setOtpHash(null);
        user.setOtpExpiresAt(null);
        user.setOtpAttempts(0);
    }

    private void send(String email, String code) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(from);
                message.setTo(email);
                message.setSubject("ESG Score - code de vérification / verification code");
                message.setText("Votre code de vérification : " + code + "\n"
                        + "Il est valable " + ttlMinutes + " minutes.\n\n"
                        + "Your verification code: " + code + "\n"
                        + "It is valid for " + ttlMinutes + " minutes.");
                sender.send(message);
                return;
            } catch (Exception e) {
                log.error("Échec de l'envoi de l'email à {} : {}", email, e.getMessage());
            }
        }
        log.warn("\n=====================================================\n"
                + "  CODE OTP pour {} : {}   (valable {} min)\n"
                + "  (aucun serveur mail configuré : mode développement)\n"
                + "=====================================================", email, code, ttlMinutes);
    }
}
