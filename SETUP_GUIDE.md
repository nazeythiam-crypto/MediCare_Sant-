# 🏥 MediCare Pro - Guide Setup & Utilisation

## ✅ Ce qui a été fait

✅ **Générateurs de données de test créés** - Médecins, structures, infirmiers, radiologues, laborantins, secrétaires  
✅ **Patient Dashboard amélioré** - Affiche maintenant les médecins disponibles et donne des messages d'erreur clairs  
✅ **API endpoint créé** - `/utilisateurs/by-role?role=medecin` pour récupérer les médecins sans restriction d'admin  

---

## 🚀 Étapes d'utilisation

### 1️⃣ **Initialiser la base de données avec des données de test**

```bash
cd c:\Users\ZeiN\projet_FN\medicare-backend
node scripts/seedData.js
```

**Output attendu:**
```
✅ 3 structures créées
✅ 4 médecins créés
✅ 1 admin créé
✅ 4 personnels créés
✅ 1 secrétaire créée
```

**Vérifier les données:**
```bash
node scripts/checkData.js
```

### 2️⃣ **Démarrer les serveurs**

**Terminal 1 - Backend:**
```bash
cd c:\Users\ZeiN\projet_FN\medicare-backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd c:\Users\ZeiN\projet_FN\medicare-frontend
npm run dev
```

---

## 🔐 Identifiants de connexion

### **PATIENT** (pour tester la prise de RV)
- Email: `zeinebou.thiam@example.com` (existant) OU créer un nouveau via Register
- Mot de passe: N'importe quel mot de passe fort créé lors de l'enregistrement

### **ADMIN** (pour créer structures/médecins si besoin)
- Email: `admin@clinic.mr`
- Mot de passe: `Admin123!`

### **MÉDECINS** (pour tester les consultations)
- `abdoulaye.bernard@clinic.mr` / `Doctor123!`
- `issa.sow@clinic.mr` / `Doctor123!`
- `fatimata.mint@clinic.mr` / `Doctor123!`
- `mohamed.diop@clinic.mr` / `Doctor123!`

### **SECRÉTAIRE** (pour enregistrer paiements)
- Email: `khadija.toure@clinic.mr`
- Mot de passe: `Secretary123!`

### **PERSONNELS**
- Infirmier: `mariam.diallo@clinic.mr` / `Staff123!`
- Radiologue: `aissatou.mint@clinic.mr` / `Staff123!`
- Laborantin: `ibrahima.sall@clinic.mr` / `Staff123!`

---

## 🧪 Scénario de test complet

### **Scénario 1: Patient prend un RV**

1. **Aller sur** http://localhost:5173
2. **Cliquer** "S'enregistrer" ou se connecter avec un compte patient
3. **Dashboard Patient** s'affiche
4. **Cliquer** "📅 Prendre un rendez-vous"
   - ✅ **Avant** (sans données): Message "❌ Aucun médecin disponible"
   - ✅ **Après** (avec seedData): Liste des 4 médecins disponibles
5. **Remplir le formulaire:**
   - Sélectionner un médecin: "Dr Abdoulaye Bernard"
   - Date/heure: Choisir date future
   - Motif: "Consultation générale"
6. **Cliquer "Confirmer"**
   - ✅ **Résultat**: Message "Rendez-vous pris avec succès !"

### **Scénario 2: Secrétaire enregistre un paiement**

1. **Se connecter** comme secrétaire (`khadija.toure@clinic.mr`)
2. **Dashboard Secrétaire** s'affiche
3. **Cliquer** "💳 Enregistrer paiement"
4. **Remplir:**
   - Patient: Sélectionner un patient
   - Montant: 10000 MRU
   - Mode: "Espèces" ou autre
5. **Cliquer "Enregistrer"**
   - ✅ **Résultat**: Paiement affiché dans "Rapport de caisse"

### **Scénario 3: Admin crée une structure**

1. **Se connecter** comme admin (`admin@clinic.mr`)
2. **Dashboard Admin** s'affiche
3. **Cliquer** "➕ Créer structure"
4. **Remplir:** Nom, type, adresse, téléphone
5. **Cliquer** "Créer"
   - ✅ **Résultat**: Nouvelle structure visible dans "Lister les structures"

---

## 📊 Tableau récapitulatif

| Feature | Status | Notes |
|---------|--------|-------|
| Registration | ✅ | Fonctionne avec validation |
| Login | ✅ | JWT tokens fonctionnels |
| Patient Dashboard | ✅ | Affiche médecins disponibles |
| Prendre RV | ✅ | Avec sélection obligatoire du médecin |
| Admin Dashboard | ✅ | Peut créer structures/users |
| Secretary Dashboard | ✅ | Enregistrement paiements/SMS |
| Doctor Dashboard | ✅ | Consultation/analyses/imaging |
| Personnel Dashboard | ✅ | Constantes/rapports/résultats |
| Database | ✅ | 10+ tables, auto-sync |

---

## 🐛 Troubleshooting

### **Problème: "Aucun médecin disponible"**
**Cause:** Pas de médecins dans la base
```bash
# Solution:
node scripts/seedData.js
```

### **Problème: API errors 401 (Unauthorized)**
**Cause:** Token JWT expiré ou manquant
**Solution:** Se déconnecter et reconnecter

### **Problème: Vite/esbuild error**
**Cause:** Fichiers JSX mal fermés
**Solution:** `npm run dev` relance automatiquement

### **Problème: Port 5000 déjà utilisé**
```bash
netstat -ano | findstr :5000  # Trouver le PID
taskkill /PID <PID> /F        # Tuer le processus
```

---

## 📝 Points importants

⚠️ **AVANT de tester:**
1. Démarrer le backend (`npm start`)
2. Vérifier que le port 3306 (MySQL) est accessible
3. Vérifier la base de données `medicare_pro` existe

⚠️ **Les données de test:**
- Les mots de passe sont `Admin123!`, `Doctor123!`, `Staff123!`
- Les emails finissent par `@clinic.mr`
- Les structures et médecins sont pré-créés

✅ **Prêt à tester!**
