const ConstanteInfirmiere = require('../models/ConstanteInfirmiere');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');

exports.getAllConstantes = async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const constantes = await ConstanteInfirmiere.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'infirmier', attributes: ['nom', 'prenom'] }
            ],
            order: [['date_mesure', 'DESC']]
        });
        res.json(constantes);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des constantes', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getConstantesByPatient = async (req, res) => {
    try {
        const constantes = await ConstanteInfirmiere.findAll({
            where: { patient_id: req.params.patientId },
            include: [
                { model: Utilisateur, as: 'infirmier', attributes: ['nom', 'prenom'] }
            ],
            order: [['date_mesure', 'DESC']]
        });
        res.json(constantes);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createConstante = async (req, res) => {
    try {
        const { patient_id, infirmier_id, temperature, tension_arterielle, frequence_cardiaque, glycemie, diurese, poids, taille } = req.body;

        const infirmier = await Utilisateur.findByPk(infirmier_id);
        if (!infirmier || !infirmier.structure_id) {
            return res.status(400).json({ message: 'Infirmier non trouvé ou non associé à une structure' });
        }

        // Vérification de sécurité
        if (req.user.role === 'patient') {
            return res.status(403).json({ message: 'Un patient ne peut pas relever de constantes' });
        }
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && req.user.structure_id !== infirmier.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const constante = await ConstanteInfirmiere.create({
            patient_id,
            infirmier_id,
            structure_id: infirmier.structure_id,
            temperature,
            tension_arterielle,
            frequence_cardiaque,
            glycemie,
            diurese,
            poids,
            taille
        });
        res.status(201).json(constante);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de l\'enregistrement', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteConstante = async (req, res) => {
    try {
        const constante = await ConstanteInfirmiere.findByPk(req.params.id);
        if (!constante) return res.status(404).json({ message: 'Constante non trouvée' });

        // Vérification de sécurité
        if (req.user.role === 'patient') return res.status(403).json({ message: 'Accès refusé' });
        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && constante.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await constante.destroy();
        res.json({ message: 'Constante supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
