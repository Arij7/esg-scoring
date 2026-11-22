-- =====================================================================
-- Migration 02 : vérification email par OTP + profil complet de l'entreprise + logo
-- À exécuter UNE FOIS dans pgAdmin (Query Tool) sur la base esg_platform,
-- APRÈS schema.sql et seed.sql. Le script peut être relancé sans danger.
-- =====================================================================

-- 1) Utilisateurs : vérification de l'email par code OTP
--    DEFAULT TRUE : les comptes déjà existants (admin, test@exemple.com) restent valides.
--    Les nouveaux comptes créés par l'application sont enregistrés avec FALSE jusqu'à la saisie du code.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified  BOOLEAN   NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_hash        VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expires_at  TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_attempts    INTEGER   NOT NULL DEFAULT 0;

-- 2) Entreprises : informations complémentaires
ALTER TABLE companies ADD COLUMN IF NOT EXISTS registration_number VARCHAR(50);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS city                VARCHAR(100);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS address             VARCHAR(255);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS phone               VARCHAR(30);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS website             VARCHAR(200);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS founded_year        SMALLINT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS description         TEXT;

-- 3) Logo de l'entreprise (table séparée pour ne pas charger l'image avec chaque entreprise)
CREATE TABLE IF NOT EXISTS company_logos (
  company_id    BIGINT       PRIMARY KEY,
  content_type  VARCHAR(50)  NOT NULL,
  data          BYTEA        NOT NULL,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logo_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
);
