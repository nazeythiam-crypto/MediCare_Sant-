# PlantUML - exports

Ce dossier contient un fichier `.puml` par diagramme UML.

## Générer en PNG (avec PlantUML installé)

Depuis la racine du projet:

```powershell
plantuml -tpng plantuml/*.puml
```

## Générer en SVG

```powershell
plantuml -tsvg plantuml/*.puml
```

## Générer avec le script automatique

Depuis la racine du projet:

```powershell
.\generate-diagrams.ps1
```

Formats disponibles:

```powershell
.\generate-diagrams.ps1 -Format png
.\generate-diagrams.ps1 -Format svg
.\generate-diagrams.ps1 -Format all
```

## Fichiers inclus

- 01-class-diagram.puml
- 02-usecase-diagram.puml
- 03-sequence-auth-login.puml
- 04-sequence-rendezvous.puml
- 05-sequence-consultation.puml
- 06-sequence-paiement.puml
- 07-sequence-notification-sms.puml
- 08-sequence-constantes-infirmier.puml
