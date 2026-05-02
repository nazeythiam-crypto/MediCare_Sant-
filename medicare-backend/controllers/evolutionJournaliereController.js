const EvolutionJournaliere = require('../models/EvolutionJournaliere');
const DossierMedical = require('../models/DossierMedical');
const Patient = require('../models/Patient');

exports.getByDossier = async (req, res) => {
    try {
        const evolutions = await EvolutionJournaliere.findAll({
            where: { dossier_medical_id: req.params.dossierId },
            order: [['date_evolution', 'DESC']]
        });
        res.json(evolutions);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.create = async (req, res) => {
    try {
        const { dossier_medical_id, date_evolution, contenu } = req.body;

        const dossier = await DossierMedical.findByPk(dossier_medical_id);
        if (!dossier) return res.status(404).json({ message: 'Dossier médical non trouvé' });

        if (req.user.structure_id && dossier.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé à ce dossier' });
        }

        const evolution = await EvolutionJournaliere.create({
            dossier_medical_id,
            date_evolution,
            contenu,
            auteur_id: req.user.id
        });
        res.status(201).json(evolution);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.update = async (req, res) => {
    try {
        const evolution = await EvolutionJournaliere.findByPk(req.params.id, {
            include: [{ model: DossierMedical, as: 'dossier_medical' }]
        });
        if (!evolution) return res.status(404).json({ message: 'Évolution non trouvée' });

        if (req.user.structure_id && evolution.dossier_medical.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { date_evolution, contenu } = req.body;
        await evolution.update({ date_evolution, contenu });
        res.json(evolution);
    } catch (error) {
        res.status(400).json({ message: 'Erreur de mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.delete = async (req, res) => {
    try {
        const evolution = await EvolutionJournaliere.findByPk(req.params.id, {
            include: [{ model: DossierMedical, as: 'dossier_medical' }]
        });
        if (!evolution) return res.status(404).json({ message: 'Évolution non trouvée' });

        if (!evolution.dossier_medical) {
            return res.status(404).json({ message: 'Dossier médical associé non trouvé' });
        }

        if (req.user.structure_id && evolution.dossier_medical.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await evolution.destroy();
        res.json({ message: 'Évolution supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
