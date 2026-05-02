/* global require, __dirname */
const fs = require('fs');
const path = require('path');

const frPath = path.join(__dirname, 'src', 'locales', 'fr.json');
let content = fs.readFileSync(frPath, 'utf8');

const replacements = {
    "Tendances Vitales": "Tendances vitales",
    "NOUVELLE SAISIE": "Nouvelle saisie",
    "Sauvegarder les Données": "Sauvegarder les données",
    "Analyses Biologiques & Résultats": "Analyses biologiques & résultats",
    "Saisir Résultats": "Saisir résultats",
    "Analyses Biologiques en Attente/Récentes": "Analyses biologiques en attente/récentes",
    "VALIDATION BIOLOGIQUE": "Validation biologique",
    "Dossier Médical": "Dossier médical",
    "Compte Rendu": "Compte rendu",
    "État des Examens": "État des examens",
    "Total Examens": "Total examens",
    "Type Examen": "Type examen",
    "Ouvrir Dossier": "Ouvrir dossier",
    "RÉDACTION COMPTE RENDU": "Rédaction compte rendu",
    "Conclusions Diagnostiques": "Conclusions diagnostiques",
    "Cliché Radio (Image/Scan)": "Cliché radio (image/scan)",
    "Valider & Archiver au Dossier": "Valider & archiver au dossier",
    "Gestion des Flux & Encaissements": "Gestion des flux & encaissements",
    "Planifier RDV": "Planifier RDV",
    "Planning des Consultations": "Planning des consultations",
    "Analytique des Paiements": "Analytique des paiements",
    "Actions Rapides": "Actions rapides",
    "Rappel Patient": "Rappel patient",
    "Total Journalier": "Total journalier",
    "Date et Heure": "Date et heure",
    "Valider la Transaction": "Valider la transaction",
    "Nouveau RDV": "Nouveau RDV",
    "Mes Consultations & Ordonnances": "Mes consultations & ordonnances",
    "Ma Santé en Graphiques": "Ma santé en graphiques",
    "Mon Profil Patient": "Mon profil patient",
    "Activité Récente": "Activité récente",
    "Modifier Profil": "Modifier profil",
    "Nouvelle Consultation": "Nouvelle consultation",
    "Prochains Patients": "Prochains patients",
    "Dossier Patient": "Dossier patient",
    "Historique des Consultations": "Historique des consultations",
    "Patient Actifs": "Patients actifs",
    "Total Mesures": "Total mesures"
};

for (const [key, val] of Object.entries(replacements)) {
    content = content.replace(new RegExp(key, 'g'), val);
}

fs.writeFileSync(frPath, content, 'utf8');
console.log('Fixed fr.json');
