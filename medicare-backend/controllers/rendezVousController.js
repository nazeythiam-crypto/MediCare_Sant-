const RendezVous = require('../models/RendezVous');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');
const Structure = require('../models/Structure');
const MedecinDisponibilite = require('../models/MedecinDisponibilite');
const {
    isDateTimeStrictlyFuture,
    isAtLeastHoursInFuture,
    isDateTimeInDisponibilites
} = require('../utils/disponibiliteValidation');

const MIN_HEURES_AVANT_RDV = 12;

async function assertRendezVousDateAndDisponibilite(medecin_id, date_heure) {
    if (!isDateTimeStrictlyFuture(date_heure)) {
        return 'La date et l\'heure du rendez-vous doivent être dans le futur.';
    }
    if (!isAtLeastHoursInFuture(date_heure, MIN_HEURES_AVANT_RDV)) {
        return `Le rendez-vous doit être réservé au moins ${MIN_HEURES_AVANT_RDV} heures à l'avance.`;
    }
    const medecin = await Utilisateur.findByPk(medecin_id, { attributes: ['id', 'role'] });
    if (!medecin || medecin.role !== 'medecin') {
        return 'Médecin invalide.';
    }
    const dispos = await MedecinDisponibilite.findAll({ where: { medecin_id } });
    if (!dispos.length) {
        return 'Aucune disponibilité n\'est définie pour ce médecin. Contactez le responsable.';
    }
    if (!isDateTimeInDisponibilites(date_heure, dispos)) {
        return 'Ce créneau ne correspond pas aux horaires de disponibilité du médecin.';
    }
    return null;
}

exports.getAllRendezVous = async (req, res) => {
    try {
        let whereClause = {};

        // Patient : uniquement ses rendez-vous
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        }
        // Personnel (hors admin) : filtrer par structure
        else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const rendezVous = await RendezVous.findAll({
            where: whereClause,
            include: [
                { model: Patient, as: 'patient', include: [{ model: Utilisateur, as: 'utilisateur', attributes: ['nom', 'prenom'] }] },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom', 'email'] },
                { model: Structure, as: 'structure', attributes: ['nom', 'type'] }
            ],
            order: [['date_heure', 'ASC']]
        });
        res.json(rendezVous);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des rendez-vous', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getRendezVousById = async (req, res) => {
    try {
        const rdv = await RendezVous.findByPk(req.params.id, {
            include: [
                { model: Patient, as: 'patient', include: [{ model: Utilisateur, as: 'utilisateur', attributes: ['nom', 'prenom'] }] },
                { model: Utilisateur, as: 'medecin', attributes: ['nom', 'prenom'] },
                { model: Structure, as: 'structure', attributes: ['nom'] }
            ]
        });
        if (!rdv) return res.status(404).json({ message: 'Rendez-vous non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || rdv.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && rdv.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        res.json(rdv);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createRendezVous = async (req, res) => {
    try {
        const { patient_id, medecin_id, structure_id, date_heure, motif } = req.body;

        const patientIdNum = Number(patient_id);
        const medecinIdNum = Number(medecin_id);
        const structureIdNum = Number(structure_id);
        if (!Number.isFinite(patientIdNum) || !Number.isFinite(medecinIdNum) || !Number.isFinite(structureIdNum)) {
            return res.status(400).json({ message: 'Données du rendez-vous invalides (patient, médecin ou structure).' });
        }

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || patientIdNum !== patientRecord.id) {
                return res.status(403).json({ message: 'Vous ne pouvez créer un rendez-vous que pour vous-même' });
            }
        } else if (req.user.structure_id != null && req.user.structure_id !== '' && !['admin', 'responsable'].includes(req.user.role)) {
            if (structureIdNum !== Number(req.user.structure_id)) {
                return res.status(403).json({ message: 'Vous ne pouvez créer un rendez-vous que pour votre structure' });
            }
        }

        const dateErr = await assertRendezVousDateAndDisponibilite(medecinIdNum, date_heure);
        if (dateErr) {
            return res.status(400).json({ message: dateErr });
        }

        const rdv = await RendezVous.create({
            patient_id: patientIdNum,
            medecin_id: medecinIdNum,
            structure_id: structureIdNum,
            date_heure,
            motif
        });

        res.status(201).json(rdv);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création du rendez-vous', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateRendezVousStatut = async (req, res) => {
    try {
        const rdv = await RendezVous.findByPk(req.params.id);
        if (!rdv) return res.status(404).json({ message: 'Rendez-vous non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || rdv.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && rdv.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { statut } = req.body;
        if (!['confirme', 'annule', 'termine'].includes(statut)) {
            return res.status(400).json({ message: 'Statut invalide' });
        }

        await rdv.update({ statut });
        res.json({ message: 'Statut du rendez-vous mis à jour', rdv });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour du statut', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateRendezVous = async (req, res) => {
    try {
        const rdv = await RendezVous.findByPk(req.params.id);
        if (!rdv) return res.status(404).json({ message: 'Rendez-vous non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || rdv.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && rdv.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const { date_heure, motif, statut, medecin_id } = req.body;

        // Validation du statut s'il est fourni
        if (statut && !['confirme', 'annule', 'termine'].includes(statut)) {
            return res.status(400).json({ message: 'Statut invalide' });
        }

        const updateData = {};
        if (date_heure) updateData.date_heure = date_heure;
        if (motif) updateData.motif = motif;
        if (statut) updateData.statut = statut;
        if (medecin_id) updateData.medecin_id = medecin_id;

        const nextMedecinId = medecin_id || rdv.medecin_id;
        const nextDateHeure = date_heure || rdv.date_heure;
        if (date_heure || medecin_id) {
            const dateErr = await assertRendezVousDateAndDisponibilite(nextMedecinId, nextDateHeure);
            if (dateErr) {
                return res.status(400).json({ message: dateErr });
            }
        }

        await rdv.update(updateData);
        res.json({ message: 'Rendez-vous mis à jour', rdv });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour du rendez-vous', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteRendezVous = async (req, res) => {
    try {
        const rdv = await RendezVous.findByPk(req.params.id);
        if (!rdv) return res.status(404).json({ message: 'Rendez-vous non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || rdv.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && rdv.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await rdv.destroy();
        res.json({ message: 'Rendez-vous supprimé' });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la suppression du rendez-vous', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
