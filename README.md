# MediCare Santé – Application Web Médicale

Plateforme de gestion intégrée pour structures médicales avec support multi-rôles.

---

## 🚀 Démarrage rapide

### Prérequis
- **Node.js** (v20+ recommandé, minimum v18)
- **MySQL** (v8+) avec une base de données `medicare_pro` créée
- **npm** ou yarn

### 1. Configuration du Backend

```bash
cd medicare-backend

# Installer les dépendances
npm install

# Configurer les variables d'environnement
# (copier .env.example en .env et ajuster si nécessaire)
cp .env.example .env

# Lancer le serveur en développement (avec redémarrage auto)
npm run dev
```

✅ Le backend démarre sur **http://localhost:5000**  
Les tables de la base de données seront créées automatiquement lors du premier démarrage.

---

### 2. Configuration du Frontend

```bash
cd medicare-frontend

# Installer les dépendances
npm install

# Configurer l'URL de l'API
# (le fichier .env est déjà à jour avec http://localhost:5000/api)

# Lancer le serveur en développement
npm run dev
```

✅ Le frontend démarre sur **http://localhost:5173**

---

## 📋 Accès et utilisation

### Page d'authentification
- Accédez à : **http://localhost:5173**
- Vous serez redirigé vers `/login`

### Inscription
- Cliquez sur « S'inscrire »
- Remplissez le formulaire avec vos données
- L'utilisateur est créé immédiatement dans la base de données
- Vous êtes redirigé vers la connexion

### Connexion
- Entrez votre email et mot de passe
- Vous serez redirigé vers votre dashboard selon votre rôle

### Rôles disponibles
- **patient** → Dashboard patient
- **medecin** → Dashboard médecin
- **infirmier** → Dashboard infirmier
- **radiologue** → Dashboard radiologue
- **laborantin** → Dashboard laborantin
- **secretaire** → Dashboard secrétaire
- **admin** → Dashboard admin
- **responsable** → Dashboard admin (gestionnaire de structure)

---

## 🔍 Diagnostic et tests

### Tester l'inscription via API
```bash
cd medicare-backend
node scripts/testRegister.js
```

### Lister les utilisateurs
```bash
cd medicare-backend
node scripts/listUsers.js
```

---

## 📁 Structure du projet

```
projet_FN/
├── medicare-backend/        # API Node.js/Express
│   ├── config/              # Configuration BD, auth
│   ├── controllers/          # Logique métier
│   ├── models/              # Modèles Sequelize
│   ├── routes/              # Endpoints API
│   ├── middleware/          # Auth, rôles
│   ├── utils/               # Utilitaires
│   └── server.js            # Point d'entrée
│
└── medicare-frontend/       # Interface React/Vite
    ├── src/
    │   ├── pages/           # Composants pages (auth, dashboards)
    │   ├── services/        # Appels API (axios)
    │   ├── store/           # État global (Zustand)
    │   ├── components/      # Composants réutilisables
    │   └── App.jsx          # App principal + routes
```

---

## 🛠 Commandes utiles

### Backend
```bash
npm run dev      # Développement avec nodemon
npm start        # Production
npm test         # Tests (si configurés)
```

### Frontend
```bash
npm run dev      # Développement avec Vite
npm run build    # Construire pour la production
npm run preview  # Prévisualiser le build
npm run lint     # Vérifier le code
```

---

## 🐛 Troubleshooting

### Le frontend affiche « Erreur lors de l'inscription »
1. Vérifiez que le backend (port 5000) est en cours d'exécution
2. Ouvrez la console du navigateur (`F12`) pour voir l'erreur détaillée
3. Assurez-vous que `.env` du frontend pointe vers la bonne URL API

### Le backend refuse les requêtes du frontend
1. Vérifiez que CORS est bien configuré dans `server.js`
2. Assurez-vous que le frontend envoie les entêtes correctes

### La base de données n'est pas remplie après l'inscription
1. Vérifiez la connexion MySQL (`.env`)
2. Exécutez `node scripts/listUsers.js` pour voir les utilisateurs
3. Vérifiez les logs du serveur backend pour les erreurs SQL

---

## 📚 Documentation supplémentaire

- **Backend API** : Documentation Swagger sur http://localhost:5000/api-docs
- **Frontend** : Consultez `CAHIER_DES_CHARGES.md` et `walkthrough.md` pour les détails

---

## 📝 Licence & Auteur

Projet © 2026 – MediCare Santé – Zeinebou
