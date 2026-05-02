-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Apr 02, 2026 at 06:01 PM
-- Server version: 9.1.0
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `medicare_pro`
--

-- --------------------------------------------------------

--
-- Table structure for table `acces_dossiers`
--

DROP TABLE IF EXISTS `acces_dossiers`;
CREATE TABLE IF NOT EXISTS `acces_dossiers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `dossier_medical_id` int NOT NULL,
  `utilisateur_id` int NOT NULL,
  `type_acces` enum('lecture','modification','prescription') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_acces` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dossier_acces` (`dossier_medical_id`),
  KEY `idx_utilisateur_acces` (`utilisateur_id`),
  KEY `idx_date_acces` (`date_acces`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `analyses`
--

DROP TABLE IF EXISTS `analyses`;
CREATE TABLE IF NOT EXISTS `analyses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `medecin_id` int NOT NULL,
  `dossier_medical_id` int DEFAULT NULL,
  `consultation_id` int DEFAULT NULL,
  `type_analyse` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` enum('demandee','en_cours','terminee') COLLATE utf8mb4_unicode_ci DEFAULT 'demandee',
  `resultat` text COLLATE utf8mb4_unicode_ci,
  `commentaire` text COLLATE utf8mb4_unicode_ci,
  `date_demande` datetime DEFAULT NULL,
  `date_resultat` datetime DEFAULT NULL,
  `structure_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_type_analyse` (`type_analyse`),
  KEY `idx_statut_analyse` (`statut`),
  KEY `idx_analyses_patient_dossier` (`patient_id`,`dossier_medical_id`),
  KEY `medecin_id` (`medecin_id`),
  KEY `dossier_medical_id` (`dossier_medical_id`),
  KEY `consultation_id` (`consultation_id`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `antecedents_details`
--

DROP TABLE IF EXISTS `antecedents_details`;
CREATE TABLE IF NOT EXISTS `antecedents_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `dossier_medical_id` int NOT NULL,
  `type_antecedent` enum('medical','chirurgical','familial','allergie','traitement') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_diagnostic` date DEFAULT NULL,
  `statut` enum('actif','resolu','en_cours') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'actif',
  `remarques` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dossier_antecedent` (`dossier_medical_id`),
  KEY `idx_type_antecedent` (`type_antecedent`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `constantes_infirmieres`
--

DROP TABLE IF EXISTS `constantes_infirmieres`;
CREATE TABLE IF NOT EXISTS `constantes_infirmieres` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `infirmier_id` int NOT NULL,
  `temperature` decimal(4,2) DEFAULT NULL,
  `tension_arterielle` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `frequence_cardiaque` int DEFAULT NULL COMMENT 'Pouls (battements/min)',
  `glycemie` decimal(5,2) DEFAULT NULL,
  `date_mesure` datetime DEFAULT NULL,
  `structure_id` int NOT NULL,
  `diurese` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Diurèse (mL/24h ou description)',
  `poids` decimal(5,2) DEFAULT NULL COMMENT 'Poids (kg)',
  `taille` decimal(5,2) DEFAULT NULL COMMENT 'Taille (cm)',
  PRIMARY KEY (`id`),
  KEY `idx_date_mesure` (`date_mesure`),
  KEY `patient_id` (`patient_id`),
  KEY `infirmier_id` (`infirmier_id`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `consultations`
--

DROP TABLE IF EXISTS `consultations`;
CREATE TABLE IF NOT EXISTS `consultations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rendez_vous_id` int NOT NULL,
  `dossier_medical_id` int NOT NULL,
  `diagnostic` text COLLATE utf8mb4_unicode_ci,
  `observations` text COLLATE utf8mb4_unicode_ci,
  `date_consultation` datetime DEFAULT NULL,
  `ordonnance` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rendez_vous_id` (`rendez_vous_id`),
  KEY `idx_consultations_rdv_dossier` (`rendez_vous_id`,`dossier_medical_id`),
  KEY `dossier_medical_id` (`dossier_medical_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `documents_medicaux`
--

DROP TABLE IF EXISTS `documents_medicaux`;
CREATE TABLE IF NOT EXISTS `documents_medicaux` (
  `id` int NOT NULL AUTO_INCREMENT,
  `dossier_medical_id` int NOT NULL,
  `consultation_id` int DEFAULT NULL,
  `type_document` enum('ordonnance','compte_rendu','certificat','autre') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `titre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `fichier_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_creation` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_by` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_dossier_document` (`dossier_medical_id`),
  KEY `idx_consultation_document` (`consultation_id`),
  KEY `idx_type_document` (`type_document`),
  KEY `documents_medicaux_ibfk_3` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dossiers_medicaux`
--

DROP TABLE IF EXISTS `dossiers_medicaux`;
CREATE TABLE IF NOT EXISTS `dossiers_medicaux` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `structure_id` int NOT NULL,
  `groupe_sanguin` enum('A+','A-','B+','B-','AB+','AB-','O+','O-') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `allergies` text COLLATE utf8mb4_unicode_ci,
  `antecedents` text COLLATE utf8mb4_unicode_ci,
  `maladies_chroniques` text COLLATE utf8mb4_unicode_ci,
  `date_creation` datetime DEFAULT NULL,
  `numero_dossier` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Numéro unique du dossier (ex: STRU-PAT-001)',
  `medecin_traitant_id` int DEFAULT NULL,
  `date_entree` date DEFAULT NULL COMMENT 'Date d''entrée du patient',
  `date_sortie` date DEFAULT NULL COMMENT 'Date de sortie du patient',
  `diagnostic_entree` text COLLATE utf8mb4_unicode_ci,
  `diagnostic_sortie` text COLLATE utf8mb4_unicode_ci,
  `histoire_maladie` text COLLATE utf8mb4_unicode_ci COMMENT 'Histoire de la maladie',
  `examen_physique_appareils` text COLLATE utf8mb4_unicode_ci COMMENT 'Examen physique des appareils (cardiovasculaire, respiratoire, etc.)',
  `resume_syndromique` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_patient_structure` (`patient_id`,`structure_id`),
  UNIQUE KEY `dossiers_medicaux_patient_id_structure_id` (`patient_id`,`structure_id`),
  KEY `structure_id` (`structure_id`),
  KEY `medecin_traitant_id` (`medecin_traitant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `evolutions_journalieres`
--

DROP TABLE IF EXISTS `evolutions_journalieres`;
CREATE TABLE IF NOT EXISTS `evolutions_journalieres` (
  `id` int NOT NULL AUTO_INCREMENT,
  `dossier_medical_id` int NOT NULL,
  `date_evolution` date NOT NULL COMMENT 'Date du jour pour l''évolution',
  `contenu` text COMMENT 'Notes d''évolution journalière',
  `auteur_id` int DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `evolutions_journalieres_dossier_medical_id_date_evolution` (`dossier_medical_id`,`date_evolution`),
  KEY `auteur_id` (`auteur_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `historique_rendez_vous`
--

DROP TABLE IF EXISTS `historique_rendez_vous`;
CREATE TABLE IF NOT EXISTS `historique_rendez_vous` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rendez_vous_id` int NOT NULL,
  `ancien_statut` enum('confirme','annule','termine') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nouveau_statut` enum('confirme','annule','termine') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `modifie_par` int NOT NULL,
  `date_modification` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `commentaire` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `idx_rdv_historique` (`rendez_vous_id`),
  KEY `idx_date_modification` (`date_modification`),
  KEY `historique_rendez_vous_ibfk_2` (`modifie_par`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `imageries`
--

DROP TABLE IF EXISTS `imageries`;
CREATE TABLE IF NOT EXISTS `imageries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `medecin_id` int NOT NULL,
  `dossier_medical_id` int DEFAULT NULL,
  `consultation_id` int DEFAULT NULL,
  `type_examen` enum('radiographie','echographie','scanner','irm') COLLATE utf8mb4_unicode_ci NOT NULL,
  `compte_rendu` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_demande` datetime DEFAULT NULL,
  `date_resultat` datetime DEFAULT NULL,
  `structure_id` int NOT NULL,
  `statut` enum('demandee','en_cours','terminee') COLLATE utf8mb4_unicode_ci DEFAULT 'demandee',
  PRIMARY KEY (`id`),
  KEY `idx_type_examen` (`type_examen`),
  KEY `idx_imageries_patient_dossier` (`patient_id`,`dossier_medical_id`),
  KEY `medecin_id` (`medecin_id`),
  KEY `dossier_medical_id` (`dossier_medical_id`),
  KEY `consultation_id` (`consultation_id`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications_sms`
--

DROP TABLE IF EXISTS `notifications_sms`;
CREATE TABLE IF NOT EXISTS `notifications_sms` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `type` enum('confirmation','rappel','resultat','annulation') COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_envoi` datetime DEFAULT NULL,
  `statut` enum('envoye','echoue') COLLATE utf8mb4_unicode_ci DEFAULT 'envoye',
  PRIMARY KEY (`id`),
  KEY `idx_date_envoi` (`date_envoi`),
  KEY `idx_type_notification` (`type`),
  KEY `idx_statut_notification` (`statut`),
  KEY `patient_id` (`patient_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `paiements`
--

DROP TABLE IF EXISTS `paiements`;
CREATE TABLE IF NOT EXISTS `paiements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `structure_id` int NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `mode_paiement` enum('especes','bankily','masrvi','sedad') COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference_transaction` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_paiement` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_date_paiement` (`date_paiement`),
  KEY `idx_mode_paiement` (`mode_paiement`),
  KEY `idx_reference` (`reference_transaction`),
  KEY `idx_paiements_patient_rdv` (`patient_id`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
CREATE TABLE IF NOT EXISTS `patients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `utilisateur_id` int NOT NULL,
  `date_naissance` date DEFAULT NULL,
  `genre` enum('M','F','Autre') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` text COLLATE utf8mb4_unicode_ci,
  `telephone_urgence` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `origine_geographique` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `religion` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `structure_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `utilisateur_id` (`utilisateur_id`),
  KEY `idx_telephone_urgence` (`telephone_urgence`),
  KEY `idx_telephone_urgence_recherche` (`telephone_urgence`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `patients`
--

INSERT INTO `patients` (`id`, `utilisateur_id`, `date_naissance`, `genre`, `adresse`, `telephone_urgence`, `created_at`, `origine_geographique`, `religion`, `structure_id`) VALUES
(2, 13, NULL, NULL, NULL, NULL, '2026-03-29 22:16:24', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `prescriptions`
--

DROP TABLE IF EXISTS `prescriptions`;
CREATE TABLE IF NOT EXISTS `prescriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `consultation_id` int NOT NULL,
  `medecin_id` int NOT NULL,
  `medicament` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `dosage` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `frequence` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `duree` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `instructions` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `date_prescription` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_consultation_prescription` (`consultation_id`),
  KEY `idx_medecin_prescription` (`medecin_id`),
  KEY `idx_medicament` (`medicament`),
  KEY `idx_consultation_medicament` (`consultation_id`,`medicament`(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rendez_vous`
--

DROP TABLE IF EXISTS `rendez_vous`;
CREATE TABLE IF NOT EXISTS `rendez_vous` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patient_id` int NOT NULL,
  `medecin_id` int NOT NULL,
  `structure_id` int NOT NULL,
  `date_heure` datetime NOT NULL,
  `statut` enum('confirme','annule','termine') COLLATE utf8mb4_unicode_ci DEFAULT 'confirme',
  `motif` text COLLATE utf8mb4_unicode_ci,
  `notification_envoyee` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_date_heure` (`date_heure`),
  KEY `idx_statut` (`statut`),
  KEY `idx_rdv_statut_consultation` (`statut`,`id`),
  KEY `patient_id` (`patient_id`),
  KEY `medecin_id` (`medecin_id`),
  KEY `structure_id` (`structure_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rendez_vous`
--

INSERT INTO `rendez_vous` (`id`, `patient_id`, `medecin_id`, `structure_id`, `date_heure`, `statut`, `motif`, `notification_envoyee`, `created_at`) VALUES
(1, 2, 14, 1, '2026-03-30 01:00:00', 'annule', 'maux de tete', 0, '2026-03-29 23:58:37');

-- --------------------------------------------------------

--
-- Table structure for table `structures`
--

DROP TABLE IF EXISTS `structures`;
CREATE TABLE IF NOT EXISTS `structures` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('cabinet','clinique','hopital') COLLATE utf8mb4_unicode_ci NOT NULL,
  `adresse` text COLLATE utf8mb4_unicode_ci,
  `ville` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `structures`
--

INSERT INTO `structures` (`id`, `nom`, `type`, `adresse`, `ville`, `telephone`, `email`, `logo`, `created_at`) VALUES
(1, 'Clinique Centrale', '', 'Rue principale 123', NULL, '222-12-34-56', NULL, NULL, '2026-03-13 00:05:00'),
(2, 'Hôpital Régional', 'hopital', 'Avenue des Soins 456', NULL, '222-56-78-90', NULL, NULL, '2026-03-13 00:05:00'),
(3, 'Centre Médical Nord', '', 'Zone Nord 789', NULL, '222-98-76-54', NULL, NULL, '2026-03-13 00:05:00'),
(4, 'Hôpital Militaire', 'hopital', 'Route de la Plage, Nouakchott', NULL, NULL, NULL, NULL, '2026-03-29 22:47:20');

-- --------------------------------------------------------

--
-- Table structure for table `utilisateurs`
--

DROP TABLE IF EXISTS `utilisateurs`;
CREATE TABLE IF NOT EXISTS `utilisateurs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mot_de_passe` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','responsable','medecin','infirmier','radiologue','laborantin','secretaire','patient') COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `structure_id` int DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `email_2` (`email`),
  UNIQUE KEY `email_3` (`email`),
  UNIQUE KEY `email_4` (`email`),
  UNIQUE KEY `email_5` (`email`),
  KEY `idx_role` (`role`),
  KEY `idx_structure` (`structure_id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `nom`, `prenom`, `email`, `mot_de_passe`, `role`, `telephone`, `structure_id`, `created_at`, `reset_token`, `reset_token_expires`) VALUES
(13, 'Zeynabou', 'THIAM', 'nazeythiam@gmail.com', '$2b$10$Zf7hzwXu2E7XHQ6nceDJSeSYtIF8ssl3Gr1NmXObI9G0S.xRsUgo6', 'patient', '+22248404879', NULL, '2026-03-29 22:16:24', NULL, NULL),
(14, 'Ahmed', 'Dr. Sidi', 'docteur.test880@medicare.mr', '$2b$10$0Hrq6IDiXg3hmnVk5KmQW.bSJeQfQAuuuE3l0nNmFzByQ6K3WhD.q', 'medecin', '12345678', 1, '2026-03-29 22:45:47', NULL, NULL),
(15, 'Sow', 'Dr. Amadou', 'docteur.militaire182@medicare.mr', '$2b$10$35csT/rDmfHGw7tOfwwJgOo9K9YlwuVEWanX8Htf2DDoyxc29xS7a', 'medecin', '45678901', 4, '2026-03-29 22:47:20', NULL, NULL),
(16, 'Principal', 'Administrateur', 'admin62@medicare.mr', '$2b$10$bOi399YguvvqfNKONoNIoeQE5OWQmNsvh0MIZ17ZSF69vcWZTPNgG', 'admin', '00000000', NULL, '2026-03-29 22:51:02', NULL, NULL),
(17, 'Test', 'Resp', 'resp348@test.mr', '$2b$10$q65f/u6P3/xGGzGfo37If.Eq2yWYH3b70ZAawuuVRws2G71Dq9idO', 'responsable', '123', 1, '2026-03-29 23:47:50', NULL, NULL),
(18, 'ali', 'sarr', 'ali@gmail.mr', '$2b$10$oQzBcnbW4XbcKzGZo0FtQux4lEo8BuwHK.Ea15InSRbC.8/E6ia/.', 'responsable', '48404879', 1, '2026-03-29 23:51:17', NULL, NULL),
(19, 'm', 'b', 'h@gmail.com', '$2b$10$PFSv3faoaT/a58AGpnPcIeaQOAPkoifo6vD4BxosSt2uEhAT.I0fy', 'medecin', NULL, 1, '2026-03-29 23:53:03', NULL, NULL),
(20, 'mami', 'diop', 'mamiRD@gmail.com', '$2b$10$aQkAOrpCdWWSLdROoW25tOp5je3nE3XNgwkiknGNaiK29XzfAxF1a', 'radiologue', NULL, 1, '2026-03-30 00:19:13', NULL, NULL),
(21, 'ami', 'lo', 'losecr@gmail.com', '$2b$10$U5nKdAVX6DpAJNRww3JM8uBxP5rnE3nZxqjxWvdYw1WmHB5fz3pza', 'secretaire', NULL, 1, '2026-03-30 00:34:20', NULL, NULL);

-- --------------------------------------------------------

--
-- Stand-in structure for view `vue_analyses_suivi`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `vue_analyses_suivi`;
CREATE TABLE IF NOT EXISTS `vue_analyses_suivi` (
`age_patient` bigint
,`analyse_id` int
,`date_demande` datetime
,`date_resultat` datetime
,`groupe_sanguin` enum('A+','A-','B+','B-','AB+','AB-','O+','O-')
,`medecin_prescripteur` varchar(201)
,`patient_nom` varchar(201)
,`statut` enum('demandee','en_cours','terminee')
,`type_analyse` varchar(191)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `vue_patients_complets`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `vue_patients_complets`;
CREATE TABLE IF NOT EXISTS `vue_patients_complets` (
`adresse` text
,`allergies` text
,`antecedents` text
,`date_naissance` date
,`email` varchar(191)
,`genre` enum('M','F','Autre')
,`groupe_sanguin` enum('A+','A-','B+','B-','AB+','AB-','O+','O-')
,`maladies_chroniques` text
,`nom` varchar(100)
,`patient_id` int
,`prenom` varchar(100)
,`structure_principale` varchar(191)
,`telephone` varchar(20)
,`telephone_urgence` varchar(20)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `vue_rendez_vous_details`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `vue_rendez_vous_details`;
CREATE TABLE IF NOT EXISTS `vue_rendez_vous_details` (
`consultation_id` int
,`date_heure` datetime
,`diagnostic` text
,`medecin_nom` varchar(201)
,`motif` text
,`patient_nom` varchar(201)
,`rendez_vous_id` int
,`statut` enum('confirme','annule','termine')
,`structure_nom` varchar(191)
,`structure_ville` varchar(100)
);

-- --------------------------------------------------------

--
-- Structure for view `vue_analyses_suivi`
--
DROP TABLE IF EXISTS `vue_analyses_suivi`;

DROP VIEW IF EXISTS `vue_analyses_suivi`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vue_analyses_suivi`  AS SELECT `a`.`id` AS `analyse_id`, `a`.`type_analyse` AS `type_analyse`, `a`.`statut` AS `statut`, `a`.`date_demande` AS `date_demande`, `a`.`date_resultat` AS `date_resultat`, concat(`up`.`nom`,' ',`up`.`prenom`) AS `patient_nom`, concat(`um`.`nom`,' ',`um`.`prenom`) AS `medecin_prescripteur`, `dm`.`groupe_sanguin` AS `groupe_sanguin`, timestampdiff(YEAR,`p`.`date_naissance`,curdate()) AS `age_patient` FROM ((((`analyses` `a` join `patients` `p` on((`a`.`patient_id` = `p`.`id`))) join `utilisateurs` `up` on((`p`.`utilisateur_id` = `up`.`id`))) join `utilisateurs` `um` on((`a`.`medecin_id` = `um`.`id`))) left join `dossiers_medicaux` `dm` on((`p`.`id` = `dm`.`patient_id`))) ;

-- --------------------------------------------------------

--
-- Structure for view `vue_patients_complets`
--
DROP TABLE IF EXISTS `vue_patients_complets`;

DROP VIEW IF EXISTS `vue_patients_complets`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vue_patients_complets`  AS SELECT `p`.`id` AS `patient_id`, `u`.`nom` AS `nom`, `u`.`prenom` AS `prenom`, `u`.`email` AS `email`, `u`.`telephone` AS `telephone`, `p`.`date_naissance` AS `date_naissance`, `p`.`genre` AS `genre`, `p`.`adresse` AS `adresse`, `p`.`telephone_urgence` AS `telephone_urgence`, `dm`.`groupe_sanguin` AS `groupe_sanguin`, `dm`.`allergies` AS `allergies`, `dm`.`antecedents` AS `antecedents`, `dm`.`maladies_chroniques` AS `maladies_chroniques`, `s`.`nom` AS `structure_principale` FROM (((`patients` `p` join `utilisateurs` `u` on((`p`.`utilisateur_id` = `u`.`id`))) left join `dossiers_medicaux` `dm` on((`p`.`id` = `dm`.`patient_id`))) left join `structures` `s` on((`dm`.`structure_id` = `s`.`id`))) ;

-- --------------------------------------------------------

--
-- Structure for view `vue_rendez_vous_details`
--
DROP TABLE IF EXISTS `vue_rendez_vous_details`;

DROP VIEW IF EXISTS `vue_rendez_vous_details`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vue_rendez_vous_details`  AS SELECT `rv`.`id` AS `rendez_vous_id`, `rv`.`date_heure` AS `date_heure`, `rv`.`statut` AS `statut`, `rv`.`motif` AS `motif`, concat(`up`.`nom`,' ',`up`.`prenom`) AS `patient_nom`, concat(`um`.`nom`,' ',`um`.`prenom`) AS `medecin_nom`, `s`.`nom` AS `structure_nom`, `s`.`ville` AS `structure_ville`, `c`.`id` AS `consultation_id`, `c`.`diagnostic` AS `diagnostic` FROM (((((`rendez_vous` `rv` join `patients` `p` on((`rv`.`patient_id` = `p`.`id`))) join `utilisateurs` `up` on((`p`.`utilisateur_id` = `up`.`id`))) join `utilisateurs` `um` on((`rv`.`medecin_id` = `um`.`id`))) join `structures` `s` on((`rv`.`structure_id` = `s`.`id`))) left join `consultations` `c` on((`rv`.`id` = `c`.`rendez_vous_id`))) ;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `acces_dossiers`
--
ALTER TABLE `acces_dossiers`
  ADD CONSTRAINT `acces_dossiers_ibfk_1` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `acces_dossiers_ibfk_2` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `analyses`
--
ALTER TABLE `analyses`
  ADD CONSTRAINT `analyses_ibfk_19` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `analyses_ibfk_20` FOREIGN KEY (`medecin_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `analyses_ibfk_21` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `analyses_ibfk_22` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `analyses_ibfk_23` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `antecedents_details`
--
ALTER TABLE `antecedents_details`
  ADD CONSTRAINT `antecedents_details_ibfk_1` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `constantes_infirmieres`
--
ALTER TABLE `constantes_infirmieres`
  ADD CONSTRAINT `constantes_infirmieres_ibfk_11` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `constantes_infirmieres_ibfk_12` FOREIGN KEY (`infirmier_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `constantes_infirmieres_ibfk_13` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `consultations`
--
ALTER TABLE `consultations`
  ADD CONSTRAINT `consultations_ibfk_10` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `consultations_ibfk_9` FOREIGN KEY (`rendez_vous_id`) REFERENCES `rendez_vous` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `documents_medicaux`
--
ALTER TABLE `documents_medicaux`
  ADD CONSTRAINT `documents_medicaux_ibfk_1` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `documents_medicaux_ibfk_2` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `documents_medicaux_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `dossiers_medicaux`
--
ALTER TABLE `dossiers_medicaux`
  ADD CONSTRAINT `dossiers_medicaux_ibfk_11` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `dossiers_medicaux_ibfk_12` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `dossiers_medicaux_ibfk_13` FOREIGN KEY (`medecin_traitant_id`) REFERENCES `utilisateurs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `evolutions_journalieres`
--
ALTER TABLE `evolutions_journalieres`
  ADD CONSTRAINT `evolutions_journalieres_ibfk_7` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `evolutions_journalieres_ibfk_8` FOREIGN KEY (`auteur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `historique_rendez_vous`
--
ALTER TABLE `historique_rendez_vous`
  ADD CONSTRAINT `historique_rendez_vous_ibfk_1` FOREIGN KEY (`rendez_vous_id`) REFERENCES `rendez_vous` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `historique_rendez_vous_ibfk_2` FOREIGN KEY (`modifie_par`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `imageries`
--
ALTER TABLE `imageries`
  ADD CONSTRAINT `imageries_ibfk_19` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `imageries_ibfk_20` FOREIGN KEY (`medecin_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `imageries_ibfk_21` FOREIGN KEY (`dossier_medical_id`) REFERENCES `dossiers_medicaux` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `imageries_ibfk_22` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `imageries_ibfk_23` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `notifications_sms`
--
ALTER TABLE `notifications_sms`
  ADD CONSTRAINT `notifications_sms_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `paiements`
--
ALTER TABLE `paiements`
  ADD CONSTRAINT `paiements_ibfk_11` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `paiements_ibfk_12` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `patients`
--
ALTER TABLE `patients`
  ADD CONSTRAINT `patients_ibfk_5` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `patients_ibfk_6` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `prescriptions`
--
ALTER TABLE `prescriptions`
  ADD CONSTRAINT `prescriptions_ibfk_1` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prescriptions_ibfk_2` FOREIGN KEY (`medecin_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rendez_vous`
--
ALTER TABLE `rendez_vous`
  ADD CONSTRAINT `rendez_vous_ibfk_13` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `rendez_vous_ibfk_14` FOREIGN KEY (`medecin_id`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `rendez_vous_ibfk_15` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD CONSTRAINT `utilisateurs_ibfk_1` FOREIGN KEY (`structure_id`) REFERENCES `structures` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
