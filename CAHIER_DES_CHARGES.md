# Cahier des charges – MediCare Santé (aligné sur l’implémentation)

Application web médicale multi-rôles pour la gestion de structures de soins.  
Version de référence : état du code au 08/04/2026.

---

## 1) Objet et périmètre réel

MediCare Santé fournit actuellement :
- une API REST Node/Express + Sequelize/MySQL,
- un frontend React/Vite avec dashboards par rôle,
- authentification JWT + contrôle d’accès par middleware,
- gestion des modules médicaux principaux (patients, rendez-vous, consultations, dossiers, analyses, imageries, constantes, évolutions journalières, paiements, notifications, disponibilités),
- interface multilingue exhaustive (fr/ar) via i18next sur tous les dashboards,
- gestion avancée des profils utilisateurs et rappels de consultation.

Ce document décrit le **périmètre implémenté** (et non le périmètre cible théorique).

---

## 2) Stack technique

| Composant | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, Zustand, React Router, i18next |
| Backend | Node.js, Express 5, Sequelize, Winston, Nodemailer, Swagger UI |
| Base de données | MySQL |
| Auth | JWT |
| Upload | Multer |
| SMS | Twilio (réel ou simulé selon configuration) |
| Paiements | Flux Mobile Money simulé (service externe prêt à intégrer) |

---

## 3) Données métier implémentées

### 3.1 Modèles présents

- `Structure`
- `Utilisateur`
- `Patient`
- `RendezVous`
- `Consultation`
- `DossierMedical`
- `Analyse`
- `Imagerie`
- `ConstanteInfirmiere`
- `EvolutionJournaliere`
- `Paiement`
- `NotificationSMS`
- `MedecinDisponibilite`

### 3.2 Remarque sur les champs

Les champs exacts sont ceux définis dans les modèles Sequelize du dossier backend `models/`.  
Certaines fiches métier (ex. structure) sont actuellement utilisées en version simplifiée côté interface (nom, type, adresse principalement dans le dashboard admin).

---

## 4) Authentification et sécurité

### 4.1 Auth

- Inscription publique d’un compte patient (`/api/auth/register`).
- Connexion email/mot de passe (`/api/auth/login`).
- Profil connecté (`/api/auth/me`).
- Mise à jour des profils utilisateurs et patients (`/api/utilisateurs/me`, `/api/patients/me`).
- Réinitialisation mot de passe via OTP email :
  - `/api/auth/forgot-password`
  - `/api/auth/reset-password`
- OTP valable 10 minutes (implémenté côté contrôleur).

### 4.2 Sécurité technique active

- `helmet`
- `cors` avec origines configurables (`CORS_ORIGINS`)
- rate limit global API : 100 req / 15 min
- rate limit auth : 5 tentatives / 15 min
- middleware JWT (`protect`) sur les routes métier
- middleware rôles (`authorize`) sur routes sensibles

### 4.3 Limite connue

Le contrôle d’accès est présent mais **hétérogène selon modules** : certaines routes restent plus ouvertes que la matrice métier idéale.

---

## 5) Rôles et interfaces frontend

Rôles supportés :
- `admin`
- `responsable`
- `medecin`
- `infirmier`
- `radiologue`
- `laborantin`
- `secretaire`
- `patient`

Dashboards existants côté frontend :
- Admin
- Responsable (réutilise le dashboard Admin)
- Médecin
- Infirmier
- Radiologue
- Laborantin
- Secrétaire
- Patient

---

## 6) API REST exposée (réel)

### 6.1 Routes montées dans `server.js`

- `/api/auth`
- `/api/structures`
- `/api/utilisateurs`
- `/api/patients`
- `/api/rendez-vous`
- `/api/consultations`
- `/api/dossiers-medicaux`
- `/api/analyses`
- `/api/imageries`
- `/api/constantes`
- `/api/evolutions-journalieres`
- `/api/paiements`
- `/api/notifications`
- `/api/stats`
- `/uploads` (statique)
- `/api-docs` (Swagger UI)

### 6.2 Endpoints auth

| Méthode | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| POST | `/api/auth/forgot-password` |
| POST | `/api/auth/reset-password` |
| GET | `/api/auth/me` |

### 6.3 Endpoints métier clés

| Module | Endpoints principaux |
|---|---|
| Structures | `GET/POST /api/structures`, `GET/PUT/DELETE /api/structures/:id` |
| Utilisateurs | `GET/POST /api/utilisateurs`, `GET/PUT/DELETE /api/utilisateurs/:id`, `GET /api/utilisateurs/by-role`, `PUT /api/utilisateurs/me` |
| Patients | `GET/POST /api/patients`, `GET/PUT/DELETE /api/patients/:id`, `PUT /api/patients/me` |
| Rendez-vous | `GET/POST /api/rendez-vous`, `GET/PUT/DELETE /api/rendez-vous/:id`, `PATCH /api/rendez-vous/:id/statut` |
| Consultations | `GET/POST /api/consultations`, `GET/PUT/DELETE /api/consultations/:id` |
| Dossiers médicaux | `GET/POST /api/dossiers-medicaux`, `GET/PUT/DELETE /api/dossiers-medicaux/:id` |
| Analyses | `GET/POST /api/analyses`, `GET/PUT/DELETE /api/analyses/:id` |
| Imageries | `GET/POST /api/imageries`, `GET/PUT /api/imageries/:id` |
| Constantes | `GET/POST /api/constantes`, `GET /api/constantes/patient/:patientId`, `DELETE /api/constantes/:id` |
| Évolutions journalières | `GET /api/evolutions-journalieres/dossier/:dossierId`, `POST /api/evolutions-journalieres`, `PUT /api/evolutions-journalieres/:id`, `DELETE /api/evolutions-journalieres/:id` |
| Paiements | `GET/POST /api/paiements`, `GET /api/paiements/:id` |
| Notifications | `GET/POST /api/notifications` |
| Disponibilités | `GET/POST/PUT/DELETE /api/medecin-disponibilites` (selon contrôleur) |
| Stats | `GET /api/stats` |

### 6.4 Format de réponse

- Succès : JSON de données métier.
- Erreur : JSON avec `message` (+ `error` en environnement de développement selon cas).

---

## 7) Intégrations externes

### 7.1 Twilio / SMS

- Envoi SMS réel si credentials Twilio présents.
- Sinon : mode simulation (log serveur).

### 7.2 Mobile Money

- Service d’initialisation de paiement présent.
- Retour simulé (`pending`) pour intégration progressive.

### 7.3 Email

- Envoi email via Nodemailer utilisé pour OTP de reset mot de passe et les rappels de consultation.

---

## 8) Internationalisation

- i18next configuré avec ressources FR/AR.
- Sélecteur de langue global présent sur l’interface.
- Couverture de traduction avancée sur les écrans principaux (auth, dashboards), avec possibilité d’étendre/normaliser les clés restantes.

---

## 9) Écarts et limites connues (à garder visibles)

1. Certaines règles métier de cloisonnement par structure/rôle restent à durcir sur quelques endpoints.
2. Le backend utilise encore `sequelize.sync` (migrations recommandées en production).
3. Le flux Mobile Money est préparé mais reste en mode simulation tant qu’aucun provider réel n’est branché.
4. Les dashboards sont fonctionnels mais certains modules peuvent encore être renforcés côté UX (notifications non-bloquantes, accessibilité modales, etc.).

---

## 10) Prérequis et lancement

### 10.1 Prérequis

- Node.js 20+ recommandé (minimum 18)
- MySQL 8+
- base `medicare_pro`

### 10.2 Variables d’environnement principales

Backend :
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRE`
- `PORT`, `NODE_ENV`, `CORS_ORIGINS`
- `TWILIO_*` (optionnel)
- SMTP (`MAIL_*` selon configuration projet)

Frontend :
- `VITE_API_URL` (ex. `http://localhost:5000/api`)

### 10.3 Commandes

```bash
# Backend
cd medicare-backend
npm install
npm run dev

# Frontend
cd medicare-frontend
npm install
npm run dev
```

---

## 11) Statut documentaire

Ce cahier remplace la version précédente orientée “cible idéale” et sert désormais de référence d’implémentation actuelle.  
Les évolutions futures devront mettre à jour ce document en même temps que le code.
