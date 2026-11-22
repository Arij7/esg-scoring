package com.esg.platform.service;

import org.springframework.http.HttpStatus;

/**
 * Erreur métier. Le "code" (ex. EMAIL_TAKEN) permet au frontend d'afficher le message
 * dans la langue de l'utilisateur ; "message" est le texte français par défaut.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final String details;

    public ApiException(HttpStatus status, String code, String message) {
        this(status, code, message, null);
    }

    public ApiException(HttpStatus status, String code, String message, String details) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }

    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }
    public String getDetails() { return details; }
}
