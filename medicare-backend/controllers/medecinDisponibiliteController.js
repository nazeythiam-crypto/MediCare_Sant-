const Utilisateur = require('../models/Utilisateur');
const MedecinDisponibilite = require('../models/MedecinDisponibilite');
const sequelize = require('../config/database');
const {
    parseDisponibilitesInput,
    disponibiliteErrorMessage
} = require('../utils/disponibiliteValidation');

exports.getDisponibilites = async (req, res) => {
    try {
        const medecin = await Utilisateur.findByPk(req.params.id, {
            attributes: ['id', 'role', 'structure_id']
        });
        if (!medecin || medecin.role !== 'medecin') {
            return res.status(404).json({ message: 'Médecin non trouvé' });
        }

        const rows = await MedecinDisponibilite.findAll({
            where: { medecin_id: medecin.id },
            order: [['jour_semaine', 'ASC'], ['heure_debut', 'ASC']]
        });
        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.replaceDisponibilites = async (req, res) => {
    try {
        const medecin = await Utilisateur.findByPk(req.params.id);
        if (!medecin || medecin.role !== 'medecin') {
            return res.status(404).json({ message: 'Médecin non trouvé' });
        }
        if (!req.user.structure_id || medecin.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const parsed = parseDisponibilitesInput(req.body.disponibilites);
        if (parsed.error) {
            return res.status(400).json({ message: disponibiliteErrorMessage(parsed.error) });
        }
        if (!parsed.slots?.length) {
            return res.status(400).json({ message: 'Au moins une plage horaire est requise.' });
        }

        const t = await sequelize.transaction();
        try {
            await MedecinDisponibilite.destroy({ where: { medecin_id: medecin.id }, transaction: t });
            await MedecinDisponibilite.bulkCreate(
                parsed.slots.map((s) => ({ ...s, medecin_id: medecin.id })),
                { transaction: t }
            );
            await t.commit();
        } catch (e) {
            await t.rollback();
            throw e;
        }

        const rows = await MedecinDisponibilite.findAll({
            where: { medecin_id: medecin.id },
            order: [['jour_semaine', 'ASC'], ['heure_debut', 'ASC']]
        });
        res.json({ message: 'Disponibilités mises à jour', disponibilites: rows });
    } catch (error) {
        res.status(400).json({
            message: error.message || 'Erreur lors de la mise à jour des disponibilités',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.createDisponibilites = async (req, res) => {
    try {
        const medecin = await Utilisateur.findByPk(req.params.id);
        if (!medecin || medecin.role !== 'medecin') {
            return res.status(404).json({ message: 'Médecin non trouvé' });
        }
        if (!req.user.structure_id || medecin.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const parsed = parseDisponibilitesInput(req.body.disponibilites);
        if (parsed.error) {
            return res.status(400).json({ message: disponibiliteErrorMessage(parsed.error) });
        }
        if (!parsed.slots?.length) {
            return res.status(400).json({ message: 'Au moins une plage horaire est requise.' });
        }

        await MedecinDisponibilite.bulkCreate(
            parsed.slots.map((s) => ({ ...s, medecin_id: medecin.id }))
        );

        const rows = await MedecinDisponibilite.findAll({
            where: { medecin_id: medecin.id },
            order: [['jour_semaine', 'ASC'], ['heure_debut', 'ASC']]
        });
        res.status(201).json({ message: 'Disponibilités ajoutées', disponibilites: rows });
    } catch (error) {
        res.status(400).json({
            message: error.message || 'Erreur lors de l\'ajout des disponibilités',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.deleteDisponibilites = async (req, res) => {
    try {
        const medecin = await Utilisateur.findByPk(req.params.id);
        if (!medecin || medecin.role !== 'medecin') {
            return res.status(404).json({ message: 'Médecin non trouvé' });
        }
        if (!req.user.structure_id || medecin.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await MedecinDisponibilite.destroy({ where: { medecin_id: medecin.id } });
        res.json({ message: 'Disponibilités supprimées' });
    } catch (error) {
        res.status(400).json({
            message: error.message || 'Erreur lors de la suppression des disponibilités',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
