package com.esg.platform.dto;

/** Réponse à l'inscription : le compte existe mais l'email doit encore être vérifié. */
public record PendingVerification(String email) {
}
