const Consultation = require('../models/Consultation');
const RendezVous = require('../models/RendezVous');
const Patient = require('../models/Patient');
const DossierMedical = require('../models/DossierMedical');

exports.getAllConsultations = async (req, res) => {
    try {
        let rdvWhere = {};
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            rdvWhere.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            rdvWhere.structure_id = req.user.structure_id;
        }

        const consultations = await Consultation.findAll({
            include: [{
                model: RendezVous,
                as: 'rendez_vous',
                where: Object.keys(rdvWhere).length ? rdvWhere : undefined,
                required: true,
                include: [{ model: Patient, as: 'patient' }]
            }]
        });
        res.json(consultations);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des consultations', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getConsultationById = async (req, res) => {
    try {
        const consultation = await Consultation.findByPk(req.params.id, {
            include: [{ model: RendezVous, as: 'rendez_vous', include: [{ model: Patient, as: 'patient' }] }]
        });
        if (!consultation) return res.status(404).json({ message: 'Consultation non trouvée' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || consultation.rendez_vous?.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && consultation.rendez_vous?.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        res.json(consultation);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createConsultation = async (req, res) => {
    try {
        const { rendez_vous_id, diagnostic, observations, ordonnance } = req.body;

        // Récupérer le rendez-vous pour obtenir patient_id et structure_id
        const rdv = await RendezVous.findByPk(rendez_vous_id);
        if (!rdv) return res.status(404).json({ message: 'Rendez-vous non trouvé' });

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && rdv.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        // Trouver ou créer le dossier médical du patient dans cette structure
        const [dossier] = await DossierMedical.findOrCreate({
            where: { patient_id: rdv.patient_id, structure_id: rdv.structure_id },
            defaults: {
                patient_id: rdv.patient_id,
                structure_id: rdv.structure_id
            }
        });

        const consultation = await Consultation.create({
            rendez_vous_id,
            dossier_medical_id: dossier.id,
            diagnostic,
            observations,
            ordonnance
        });

        // Mettre à jour le statut du rdv en 'termine'
        await rdv.update({ statut: 'termine' });

        res.status(201).json(consultation);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateConsultation = async (req, res) => {
    try {
        const consultation = await Consultation.findByPk(req.params.id, {
            include: [{ model: RendezVous, as: 'rendez_vous' }]
        });
        if (!consultation) return res.status(404).json({ message: 'Consultation non trouvée' });

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && consultation.rendez_vous?.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { diagnostic, observations, ordonnance } = req.body;
        await consultation.update({ diagnostic, observations, ordonnance });
        res.json(consultation);
    } catch (error) {
        res.status(400).json({ message: 'Erreur de mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteConsultation = async (req, res) => {
    try {
        const consultation = await Consultation.findByPk(req.params.id, {
            include: [{ model: RendezVous, as: 'rendez_vous' }]
        });
        if (!consultation) return res.status(404).json({ message: 'Consultation non trouvée' });

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && consultation.rendez_vous?.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await consultation.destroy();
        res.json({ message: 'Consultation supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
