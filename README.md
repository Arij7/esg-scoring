# ESG Score — plateforme SaaS de scoring ESG

Backend Spring Boot + PostgreSQL, frontend React + Vite.

## 1. Base de données (pgAdmin, base `esg_platform`)
Dans le **Query Tool**, exécuter dans cet ordre (une fois) :
1. `database/schema.sql` et `database/seed.sql` (déjà faits si la base existe)
2. `database/migration-02-otp-profil.sql` : ajoute l'OTP, le profil entreprise complet et le logo
3. `database/test-accounts.sql` : crée des comptes de test (relançable)

## 2. Backend (terminal 1)
```powershell
cd backend
$env:DB_PASSWORD="votre_mot_de_passe_postgres"
mvn clean spring-boot:run
```
Attendre `Started EsgPlatformApplication`. Test : http://localhost:8080/api/health

## 3. Frontend (terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
Ouvrir http://localhost:5173

## 4. Comptes de test
| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@esg.local | Admin@12345 |
| Entreprise (profil complet) | greentech@test.esg | Test@12345 |
| Entreprise (profil complet) | atlas@test.esg | Test@12345 |
| Entreprise (profil complet) | agro@test.esg | Test@12345 |

Ces comptes sont déjà vérifiés : pas de code OTP à saisir.

## 5. Code OTP à l'inscription
Quand on crée un compte, un code à 6 chiffres est généré (valable 10 min, 5 essais, renvoi toutes les 30 s).
**Sans serveur mail configuré, le code s'affiche dans le terminal du backend** :
```
  CODE OTP pour nom@exemple.com : 123456   (valable 10 min)
```
Pour envoyer de vrais emails (exemple Gmail avec un « mot de passe d'application »), définir avant de lancer le backend :
```powershell
$env:SPRING_MAIL_HOST="smtp.gmail.com"
$env:SPRING_MAIL_PORT="587"
$env:SPRING_MAIL_USERNAME="votre.adresse@gmail.com"
$env:SPRING_MAIL_PASSWORD="mot_de_passe_application"
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH="true"
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE="true"
$env:MAIL_FROM="votre.adresse@gmail.com"
```

## 6. Parcours à tester
1. Page d'accueil publique (http://localhost:5173) : thème clair/sombre et langue FR/EN en haut.
2. Créer un compte, récupérer le code dans le terminal du backend, le saisir.
3. Compléter le profil de l'entreprise et ajouter le logo (obligatoire avant la première évaluation, sauf logo et site web).
4. Créer une évaluation, saisir les 15 indicateurs, calculer le score, consulter le tableau de bord.
5. Se connecter en administrateur : page d'administration.
