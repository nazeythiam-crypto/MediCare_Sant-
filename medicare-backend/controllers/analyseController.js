const Analyse = require('../models/Analyse');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');

exports.getAllAnalyses = async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const analyses = await Analyse.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom'] }
            ]
        });
        res.json(analyses);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des analyses', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getAnalyseById = async (req, res) => {
    try {
        const analyse = await Analyse.findByPk(req.params.id, {
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom'] }
            ]
        });
        if (!analyse) return res.status(404).json({ message: 'Analyse non trouvée' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || analyse.patient_id !== patientRecord.id) return res.status(403).json({ message: 'Accès refusé' });
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && analyse.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        res.json(analyse);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createAnalyse = async (req, res) => {
    try {
        const { patient_id, medecin_id, type_analyse } = req.body;

        // Récupérer la structure du médecin
        const medecin = await Utilisateur.findByPk(medecin_id);
        if (!medecin || !medecin.structure_id) {
            return res.status(400).json({ message: 'Médecin non trouvé ou non associé à une structure' });
        }

        // Vérification de sécurité
        if (req.user.role === 'patient') {
            return res.status(403).json({ message: 'Un patient ne peut pas créer d\'analyse' });
        }
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && req.user.structure_id !== medecin.structure_id) {
            return res.status(403).json({ message: 'Accès refusé pour cette structure' });
        }

        const laborantinCount = await Utilisateur.count({
            where: {
                structure_id: medecin.structure_id,
                role: 'laborantin'
            }
        });
        if (laborantinCount === 0) {
            return res.status(400).json({
                message: 'Impossible de demander une analyse: aucun laborantin n\'est affecté à cette structure.'
            });
        }

        const analyse = await Analyse.create({
            patient_id,
            medecin_id,
            structure_id: medecin.structure_id,
            type_analyse
        });
        res.status(201).json(analyse);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création de l\'analyse', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateAnalyse = async (req, res) => {
    try {
        const analyse = await Analyse.findByPk(req.params.id);
        if (!analyse) return res.status(404).json({ message: 'Analyse non trouvée' });

        // Vérification de sécurité
        if (req.user.role === 'patient') return res.status(403).json({ message: 'Accès refusé' });
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && analyse.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { statut, resultat, resultats, commentaire, interpretation } = req.body;

        // Mappage pour compatibilité front-end
        const finalStatut = statut === 'complete' ? 'terminee' : statut;
        const finalResultat = resultat || resultats;
        const finalCommentaire = commentaire || interpretation;

        const date_resultat = finalStatut === 'terminee' ? new Date() : analyse.date_resultat;

        await analyse.update({
            statut: finalStatut,
            resultat: finalResultat,
            commentaire: finalCommentaire,
            date_resultat
        });
        res.json(analyse);
    } catch (error) {
        res.status(400).json({ message: 'Erreur de mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteAnalyse = async (req, res) => {
    try {
        const analyse = await Analyse.findByPk(req.params.id);
        if (!analyse) return res.status(404).json({ message: 'Analyse non trouvée' });

        // Vérification de sécurité
        if (req.user.role === 'patient') return res.status(403).json({ message: 'Accès refusé' });
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && analyse.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await analyse.destroy();
        res.json({ message: 'Analyse supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
