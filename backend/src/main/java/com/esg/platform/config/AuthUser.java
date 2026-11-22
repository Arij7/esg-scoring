package com.esg.platform.config;

import com.esg.platform.model.Role;

/** Utilisateur connecté, extrait du jeton JWT (aucun accès base de données). */
public record AuthUser(Long id, String email, Role role, Long companyId) {
}
