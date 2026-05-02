-- Table des plages hebdomadaires par médecin (jour 1=lundi … 7=dimanche)
CREATE TABLE IF NOT EXISTS `medecin_disponibilites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `medecin_id` int NOT NULL,
  `jour_semaine` tinyint NOT NULL COMMENT '1=lundi .. 7=dimanche',
  `heure_debut` time NOT NULL,
  `heure_fin` time NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_medecin_disponibilites_medecin` (`medecin_id`),
  CONSTRAINT `medecin_disponibilites_ibfk_1` FOREIGN KEY (`medecin_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Exemple : lun–ven 8h–18h pour tous les médecins existants (à adapter)
-- INSERT INTO medecin_disponibilites (medecin_id, jour_semaine, heure_debut, heure_fin)
-- SELECT id, j, '08:00:00', '18:00:00' FROM utilisateurs CROSS JOIN (SELECT 1 AS j UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) AS days WHERE role = 'medecin';
