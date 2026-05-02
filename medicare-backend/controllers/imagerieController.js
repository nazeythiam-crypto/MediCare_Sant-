const Imagerie = require('../models/Imagerie');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');

exports.getAllImageries = async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const imageries = await Imagerie.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom'] }
            ]
        });
        res.json(imageries);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération de l\'imagerie', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getImagerieById = async (req, res) => {
    try {
        const imagerie = await Imagerie.findByPk(req.params.id, {
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom'] }
            ]
        });
        if (!imagerie) return res.status(404).json({ message: 'Examen Imagerie non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || imagerie.patient_id !== patientRecord.id) return res.status(403).json({ message: 'Accès refusé' });
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && imagerie.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        res.json(imagerie);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createImagerie = async (req, res) => {
    try {
        const { patient_id, medecin_id, type_examen } = req.body;

        // Récupérer la structure du médecin
        const medecin = await Utilisateur.findByPk(medecin_id);
        if (!medecin || !medecin.structure_id) {
            return res.status(400).json({ message: 'Médecin non trouvé ou non associé à une structure' });
        }

        // Vérification de sécurité
        if (req.user.role === 'patient') {
            return res.status(403).json({ message: 'Un patient ne peut pas créer d\'imagerie' });
        }
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && req.user.structure_id !== medecin.structure_id) {
            return res.status(403).json({ message: 'Accès refusé pour cette structure' });
        }

        const radiologueCount = await Utilisateur.count({
            where: {
                structure_id: medecin.structure_id,
                role: 'radiologue'
            }
        });
        if (radiologueCount === 0) {
            return res.status(400).json({
                message: 'Impossible de demander une imagerie: aucun radiologue n\'est affecté à cette structure.'
            });
        }

        const imagerie = await Imagerie.create({
            patient_id,
            medecin_id,
            structure_id: medecin.structure_id,
            type_examen
        });
        res.status(201).json(imagerie);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateImagerie = async (req, res) => {
    try {
        const imagerie = await Imagerie.findByPk(req.params.id);
        if (!imagerie) return res.status(404).json({ message: 'Examen Imagerie non trouvé' });

        // Vérification de sécurité
        if (req.user.role === 'patient') return res.status(403).json({ message: 'Accès refusé' });
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && imagerie.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { compte_rendu, statut } = req.body;
        const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
        const date_resultat = (compte_rendu || req.file) ? new Date() : imagerie.date_resultat;

        await imagerie.update({
            compte_rendu,
            image_url,
            date_resultat,
            statut: statut || (compte_rendu ? 'terminee' : imagerie.statut)
        });
        res.json(imagerie);
    } catch (error) {
        res.status(400).json({ message: 'Erreur de mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
