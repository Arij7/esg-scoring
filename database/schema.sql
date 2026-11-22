-- ============================================================
-- Plateforme SaaS de scoring ESG - Schéma de la base (V1)
-- Moteur : PostgreSQL 14+ (testé sur PostgreSQL 16)
-- Source : docs/diagrams/class-diagram.drawio
--
-- Les énumérations sont des VARCHAR + CHECK (et non des types ENUM
-- natifs) pour rester simples à mapper avec JPA (@Enumerated STRING).
-- Ce script s'exécute dans la base déjà créée (esg_platform).
-- ============================================================

-- ------------------------------------------------------------
-- companies : entreprises évaluées
-- ------------------------------------------------------------
CREATE TABLE companies (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  sector          VARCHAR(100) NOT NULL,
  size            VARCHAR(10)  NOT NULL,
  country         VARCHAR(60)  NOT NULL,
  employee_count  INTEGER      NOT NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_company_size      CHECK (size IN ('SMALL','MEDIUM','LARGE')),
  CONSTRAINT chk_company_employees CHECK (employee_count > 0)
);

-- ------------------------------------------------------------
-- users : comptes de connexion
-- company_id est NULL pour l'administrateur.
-- UNIQUE(company_id) : un seul utilisateur par entreprise en V1.
-- ------------------------------------------------------------
CREATE TABLE users (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email          VARCHAR(190) NOT NULL,
  password_hash  VARCHAR(100) NOT NULL,
  full_name      VARCHAR(150) NOT NULL,
  role           VARCHAR(20)  NOT NULL DEFAULT 'COMPANY_USER',
  company_id     BIGINT       NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email   UNIQUE (email),
  CONSTRAINT uq_users_company UNIQUE (company_id),
  CONSTRAINT fk_users_company FOREIGN KEY (company_id)
    REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT chk_user_role CHECK (role IN ('COMPANY_USER','ADMIN')),
  CONSTRAINT chk_user_company_role CHECK (
    (role = 'ADMIN' AND company_id IS NULL) OR
    (role = 'COMPANY_USER' AND company_id IS NOT NULL)
  )
);

-- ------------------------------------------------------------
-- methodologies : versions de la méthode de calcul (traçabilité)
-- weight_e + weight_s + weight_g = 1
-- L'index partiel garantit une seule méthodologie active à la fois.
-- ------------------------------------------------------------
CREATE TABLE methodologies (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  version     VARCHAR(20)  NOT NULL,
  weight_e    NUMERIC(4,3) NOT NULL,
  weight_s    NUMERIC(4,3) NOT NULL,
  weight_g    NUMERIC(4,3) NOT NULL,
  active      BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_methodology_version UNIQUE (version),
  CONSTRAINT chk_weights_range CHECK (
    weight_e BETWEEN 0 AND 1 AND weight_s BETWEEN 0 AND 1 AND weight_g BETWEEN 0 AND 1
  ),
  CONSTRAINT chk_weights_sum CHECK (weight_e + weight_s + weight_g = 1)
);
CREATE UNIQUE INDEX uq_methodology_active ON methodologies (active) WHERE active;

-- ------------------------------------------------------------
-- indicators : référentiel des indicateurs ESG
-- direction : HIGHER_IS_BETTER, LOWER_IS_BETTER ou BOOLEAN (oui/non)
-- weight : poids de l'indicateur dans son pilier
-- ------------------------------------------------------------
CREATE TABLE indicators (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code           VARCHAR(40)   NOT NULL,
  label          VARCHAR(200)  NOT NULL,
  pillar         CHAR(1)       NOT NULL,
  unit           VARCHAR(40)   NOT NULL,
  direction      VARCHAR(20)   NOT NULL,
  min_threshold  NUMERIC(12,3) NOT NULL,
  max_threshold  NUMERIC(12,3) NOT NULL,
  weight         NUMERIC(5,3)  NOT NULL DEFAULT 1.000,
  active         BOOLEAN       NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_indicators_code UNIQUE (code),
  CONSTRAINT chk_indicator_pillar    CHECK (pillar IN ('E','S','G')),
  CONSTRAINT chk_indicator_direction CHECK (direction IN ('HIGHER_IS_BETTER','LOWER_IS_BETTER','BOOLEAN')),
  CONSTRAINT chk_threshold_order     CHECK (min_threshold < max_threshold),
  CONSTRAINT chk_indicator_weight    CHECK (weight > 0)
);
CREATE INDEX idx_indicators_pillar ON indicators (pillar);

-- ------------------------------------------------------------
-- evaluations : une évaluation par entreprise et par période
-- ------------------------------------------------------------
CREATE TABLE evaluations (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id      BIGINT      NOT NULL,
  methodology_id  BIGINT      NOT NULL,
  period          SMALLINT    NOT NULL,
  status          VARCHAR(10) NOT NULL DEFAULT 'DRAFT',
  created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at    TIMESTAMP   NULL,
  CONSTRAINT uq_evaluation_company_period UNIQUE (company_id, period),
  CONSTRAINT fk_evaluations_company FOREIGN KEY (company_id)
    REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_evaluations_methodology FOREIGN KEY (methodology_id)
    REFERENCES methodologies (id),
  CONSTRAINT chk_evaluation_status CHECK (status IN ('DRAFT','VALIDATED','SCORED')),
  CONSTRAINT chk_evaluation_period CHECK (period BETWEEN 2000 AND 2100)
);
CREATE INDEX idx_evaluations_methodology ON evaluations (methodology_id);

-- ------------------------------------------------------------
-- indicator_values : valeurs saisies (composition de evaluations)
-- Une valeur numérique OU booléenne, jamais les deux.
-- ------------------------------------------------------------
CREATE TABLE indicator_values (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  evaluation_id     BIGINT        NOT NULL,
  indicator_id      BIGINT        NOT NULL,
  numeric_value     NUMERIC(14,3) NULL,
  boolean_value     BOOLEAN       NULL,
  normalized_score  NUMERIC(5,2)  NULL,
  CONSTRAINT uq_value_evaluation_indicator UNIQUE (evaluation_id, indicator_id),
  CONSTRAINT fk_values_evaluation FOREIGN KEY (evaluation_id)
    REFERENCES evaluations (id) ON DELETE CASCADE,
  CONSTRAINT fk_values_indicator FOREIGN KEY (indicator_id)
    REFERENCES indicators (id),
  CONSTRAINT chk_value_not_negative CHECK (numeric_value IS NULL OR numeric_value >= 0),
  CONSTRAINT chk_value_single_type  CHECK (numeric_value IS NULL OR boolean_value IS NULL),
  CONSTRAINT chk_normalized_range   CHECK (normalized_score IS NULL OR normalized_score BETWEEN 0 AND 100)
);
CREATE INDEX idx_values_indicator ON indicator_values (indicator_id);

-- ------------------------------------------------------------
-- scores : résultats calculés (composition de evaluations)
-- ------------------------------------------------------------
CREATE TABLE scores (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  evaluation_id  BIGINT       NOT NULL,
  score_e        NUMERIC(5,2) NOT NULL,
  score_s        NUMERIC(5,2) NOT NULL,
  score_g        NUMERIC(5,2) NOT NULL,
  score_global   NUMERIC(5,2) NOT NULL,
  computed_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_scores_evaluation UNIQUE (evaluation_id),
  CONSTRAINT fk_scores_evaluation FOREIGN KEY (evaluation_id)
    REFERENCES evaluations (id) ON DELETE CASCADE,
  CONSTRAINT chk_scores_range CHECK (
    score_e BETWEEN 0 AND 100 AND score_s BETWEEN 0 AND 100 AND
    score_g BETWEEN 0 AND 100 AND score_global BETWEEN 0 AND 100
  )
);
