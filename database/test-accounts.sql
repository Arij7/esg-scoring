-- =====================================================================
-- Comptes de TEST (à exécuter après migration-02-otp-profil.sql)
-- Chaque compte est déjà vérifié (pas d'OTP) et son profil d'entreprise est complet.
-- Mot de passe commun : Test@12345
-- Le script peut être relancé : un compte déjà présent n'est pas recréé.
-- =====================================================================

WITH c AS (
  INSERT INTO companies (name, sector, size, country, employee_count, registration_number, city, address, phone, website, founded_year, description)
  SELECT 'GreenTech Solutions', 'Services numériques', 'SMALL', 'Tunisie', 35, 'TN-1234567A', 'Tunis', '12 Rue de la Liberté, Lac 1', '+216 71 123 456', 'https://greentech.example.com', 2016, 'Éditeur de solutions logicielles pour la gestion énergétique des bâtiments.'
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'greentech@test.esg')
  RETURNING id
)
INSERT INTO users (email, password_hash, full_name, role, company_id, email_verified)
SELECT 'greentech@test.esg', '$2b$10$WmUT4C3bsbXZfYVz.Orpv.stltT0r78jrXHAw.oG5bZQJw.uumA7y', 'Amine Ben Salah', 'COMPANY_USER', c.id, TRUE FROM c;

WITH c AS (
  INSERT INTO companies (name, sector, size, country, employee_count, registration_number, city, address, phone, website, founded_year, description)
  SELECT 'Atlas Textile', 'Textile et habillement', 'MEDIUM', 'Maroc', 180, 'MA-998877', 'Casablanca', 'Zone industrielle Ain Sebaa, Lot 45', '+212 522 345 678', 'https://atlas-textile.example.com', 2005, 'Fabrication de vêtements pour des marques européennes, avec une démarche d''économie circulaire.'
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'atlas@test.esg')
  RETURNING id
)
INSERT INTO users (email, password_hash, full_name, role, company_id, email_verified)
SELECT 'atlas@test.esg', '$2b$10$WmUT4C3bsbXZfYVz.Orpv.stltT0r78jrXHAw.oG5bZQJw.uumA7y', 'Salma El Idrissi', 'COMPANY_USER', c.id, TRUE FROM c;

WITH c AS (
  INSERT INTO companies (name, sector, size, country, employee_count, registration_number, city, address, phone, website, founded_year, description)
  SELECT 'Agro Sahel', 'Agroalimentaire', 'LARGE', 'Algérie', 650, 'DZ-5566778', 'Oran', 'Route de l''Aéroport, BP 120', '+213 41 234 567', 'https://agrosahel.example.com', 1998, 'Transformation et distribution de produits agricoles sur le marché maghrébin.'
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'agro@test.esg')
  RETURNING id
)
INSERT INTO users (email, password_hash, full_name, role, company_id, email_verified)
SELECT 'agro@test.esg', '$2b$10$WmUT4C3bsbXZfYVz.Orpv.stltT0r78jrXHAw.oG5bZQJw.uumA7y', 'Karim Haddad', 'COMPANY_USER', c.id, TRUE FROM c;

-- Vérification : doit afficher les comptes de test (+ l'admin)
SELECT u.email, u.role, u.email_verified, c.name AS entreprise
FROM users u LEFT JOIN companies c ON c.id = u.company_id
ORDER BY u.id;
