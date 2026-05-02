const { Op } = require('sequelize');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');
const RendezVous = require('../models/RendezVous');

exports.getAllPatients = async (req, res) => {
    try {
        const { utilisateur_id, avec_rdv_dans_structure } = req.query;

        // Patient ne peut voir que son propre enregistrement ; créer l'enregistrement si absent (inscription ancienne)
        if (req.user.role === 'patient') {
            let patient = await Patient.findOne({
                where: { utilisateur_id: req.user.id },
                include: [{ model: Utilisateur, as: 'utilisateur', attributes: ['nom', 'prenom', 'email', 'telephone'] }]
            });
            if (!patient) {
                patient = await Patient.create({ utilisateur_id: req.user.id });
                patient = await Patient.findByPk(patient.id, {
                    include: [{ model: Utilisateur, as: 'utilisateur', attributes: ['nom', 'prenom', 'email', 'telephone'] }]
                });
            }
            return res.json(patient ? [patient] : []);
        }

        let whereClause = utilisateur_id ? { utilisateur_id } : {};

        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'L\'admin n\'a pas accès à la liste des patients' });
        }

        /* Secrétaire : liste restreinte aux patients ayant déjà eu au moins un RDV dans la structure */
        if (
            req.user.role === 'secretaire' &&
            avec_rdv_dans_structure === '1' &&
            req.user.structure_id != null &&
            req.user.structure_id !== ''
        ) {
            const structureIdNum = Number(req.user.structure_id);
            if (!Number.isFinite(structureIdNum)) {
                return res.json([]);
            }
            const rdvs = await RendezVous.findAll({
                attributes: ['patient_id'],
                where: { structure_id: structureIdNum },
                raw: true
            });
            const patientIds = [...new Set(rdvs.map((r) => r.patient_id).filter((id) => id != null))];
            if (patientIds.length === 0) {
                return res.json([]);
            }
            /* Pas de filtre structure_id sur le dossier patient : l’historique RDV dans cette structure suffit */
            whereClause.id = { [Op.in]: patientIds };
        } else if (req.user.structure_id && ['responsable', 'medecin', 'secretaire', 'infirmier', 'radiologue', 'laborantin'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }
        const patients = await Patient.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [{
                model: Utilisateur,
                as: 'utilisateur',
                attributes: ['nom', 'prenom', 'email', 'telephone']
            }]
        });
        res.json(patients);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des patients', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findByPk(req.params.id, {
            include: [{
                model: Utilisateur,
                as: 'utilisateur',
                attributes: ['nom', 'prenom', 'email', 'telephone']
            }]
        });
        if (!patient) return res.status(404).json({ message: 'Patient non trouvé' });

        if (req.user.role === 'patient' && patient.utilisateur_id !== req.user.id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'L\'admin n\'a pas accès aux dossiers patients' });
        }
        if (req.user.structure_id && patient.structure_id && patient.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Ce patient n\'appartient pas à votre structure.' });
        }

        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createPatient = async (req, res) => {
    try {
        const { utilisateur_id, date_naissance, genre, adresse, telephone_urgence, structure_id, origine_geographique, religion } = req.body;

        const user = await Utilisateur.findByPk(utilisateur_id);
        if (!user) return res.status(404).json({ message: 'L\'utilisateur associé n\'existe pas' });

        const finalStructureId = structure_id || req.user.structure_id;

        const patient = await Patient.create({
            utilisateur_id,
            date_naissance,
            genre,
            adresse,
            telephone_urgence,
            structure_id: finalStructureId,
            origine_geographique,
            religion
        });

        res.status(201).json(patient);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création du patient', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updatePatient = async (req, res) => {
    try {
        const patient = await Patient.findByPk(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient non trouvé' });

        if (req.user.structure_id && patient.structure_id && patient.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé. Patient hors structure.' });
        }

        const { date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion } = req.body;
        await patient.update({ date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion });
        res.json(patient);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateMyPatient = async (req, res) => {
    try {
        if (req.user.role !== 'patient') {
            return res.status(403).json({ message: 'Réservé aux patients' });
        }
        const patient = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
        if (!patient) return res.status(404).json({ message: 'Fiche patient non trouvée' });

        const { date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion } = req.body;
        await patient.update({ date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion });
        res.json(patient);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findByPk(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient non trouvé' });

        if (req.user.structure_id && patient.structure_id && patient.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé. Patient hors structure.' });
        }

        await patient.destroy();
        res.json({ message: 'Patient supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
