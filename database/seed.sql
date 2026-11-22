-- ============================================================
-- Données initiales (V1) - PostgreSQL
-- Seuils = choix du projet pour la démonstration, pas des normes officielles.
-- ============================================================

-- Méthodologie active : E 40 %, S 30 %, G 30 %
INSERT INTO methodologies (version, weight_e, weight_s, weight_g, active)
VALUES ('1.0', 0.400, 0.300, 0.300, TRUE);

-- 15 indicateurs : 5 par pilier
INSERT INTO indicators (code, label, pillar, unit, direction, min_threshold, max_threshold, weight) VALUES
-- Pilier E (environnement)
('ENERGY_PER_EMPLOYEE', 'Consommation d''électricité par employé',     'E', 'kWh/employé/an',      'LOWER_IS_BETTER',  1000, 10000, 1),
('WATER_PER_EMPLOYEE',  'Consommation d''eau par employé',             'E', 'm3/employé/an',       'LOWER_IS_BETTER',    10,   100, 1),
('CO2_PER_EMPLOYEE',    'Émissions de CO2 par employé',                'E', 'tCO2e/employé/an',    'LOWER_IS_BETTER',     1,    20, 1),
('WASTE_RECYCLED_RATE', 'Part des déchets recyclés',                   'E', '%',                   'HIGHER_IS_BETTER',    0,   100, 1),
('RENEWABLE_SHARE',     'Part d''énergies renouvelables',              'E', '%',                   'HIGHER_IS_BETTER',    0,   100, 1),
-- Pilier S (social)
('TRAINING_HOURS',      'Heures de formation par employé',             'S', 'h/employé/an',        'HIGHER_IS_BETTER',    0,    40, 1),
('ACCIDENT_RATE',       'Accidents du travail pour 100 employés',      'S', 'accidents/100 empl.', 'LOWER_IS_BETTER',     0,    10, 1),
('WOMEN_SHARE',         'Part de femmes dans l''effectif',             'S', '%',                   'HIGHER_IS_BETTER',    0,    50, 1),
('TURNOVER_RATE',       'Taux de rotation du personnel',               'S', '%',                   'LOWER_IS_BETTER',     0,    30, 1),
('HEALTH_SAFETY_POLICY','Politique santé et sécurité formalisée',      'S', 'oui/non',             'BOOLEAN',             0,     1, 1),
-- Pilier G (gouvernance)
('ETHICS_CODE',         'Code d''éthique et de conduite',              'G', 'oui/non',             'BOOLEAN',             0,     1, 1),
('ANTI_CORRUPTION',     'Procédure anti-corruption et de signalement', 'G', 'oui/non',             'BOOLEAN',             0,     1, 1),
('RISK_MANAGEMENT',     'Processus de gestion des risques',            'G', 'oui/non',             'BOOLEAN',             0,     1, 1),
('DATA_PROTECTION',     'Politique de protection des données',         'G', 'oui/non',             'BOOLEAN',             0,     1, 1),
('TRANSPARENCY_REPORT', 'Publication d''un rapport de durabilité',     'G', 'oui/non',             'BOOLEAN',             0,     1, 1);

-- Administrateur de démonstration
-- email : admin@esg.local   mot de passe : Admin@12345   (À CHANGER hors développement)
INSERT INTO users (email, password_hash, full_name, role, company_id)
VALUES ('admin@esg.local', '$2a$10$wj1U2mj2R03j/7dUy1sUcuJOp9bjWUxibWpPte3GjkC92E7.YhREe', 'Administrateur', 'ADMIN', NULL);
