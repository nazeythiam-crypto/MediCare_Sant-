const DossierMedical = require('../models/DossierMedical');
const Patient = require('../models/Patient');
const Structure = require('../models/Structure');
const Utilisateur = require('../models/Utilisateur');
const EvolutionJournaliere = require('../models/EvolutionJournaliere');

const patientIncludeWithUtilisateur = {
    model: Patient,
    as: 'patient',
    include: [{ model: Utilisateur, as: 'utilisateur', attributes: ['nom', 'prenom', 'telephone'] }]
};

exports.getAllDossiers = async (req, res) => {
    try {
        let whereClause = {};

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const limitedRoles = ['infirmier', 'radiologue', 'laborantin'];
        const attributes = limitedRoles.includes(req.user.role)
            ? ['id', 'patient_id', 'structure_id', 'groupe_sanguin', 'allergies']
            : undefined;

        const dossiers = await DossierMedical.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            attributes,
            include: [
                patientIncludeWithUtilisateur,
                { model: Structure, as: 'structure', attributes: ['nom'] }
            ]
        });
        res.json(dossiers);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des dossiers', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getDossierById = async (req, res) => {
    try {
        const dossier = await DossierMedical.findByPk(req.params.id, {
            include: [
                patientIncludeWithUtilisateur,
                { model: Structure, as: 'structure' },
                { model: Utilisateur, as: 'medecin_traitant', attributes: ['id', 'nom', 'prenom'] },
                { model: EvolutionJournaliere, as: 'evolutions_journalieres', separate: true, order: [['date_evolution', 'DESC']] }
            ]
        });
        if (!dossier) return res.status(404).json({ message: 'Dossier non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || dossier.patient_id !== patientRecord.id) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && dossier.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        // Accès limité pour infirmier, radiologue, laborantin : uniquement infos essentielles
        const limitedRoles = ['infirmier', 'radiologue', 'laborantin'];
        if (limitedRoles.includes(req.user.role)) {
            const limited = {
                id: dossier.id,
                patient_id: dossier.patient_id,
                structure_id: dossier.structure_id,
                groupe_sanguin: dossier.groupe_sanguin,
                allergies: dossier.allergies,
                patient: dossier.patient,
                structure: dossier.structure
            };
            return res.json(limited);
        }

        res.json(dossier);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createDossier = async (req, res) => {
    try {
        const {
            patient_id, structure_id, groupe_sanguin, allergies, antecedents, maladies_chroniques,
            numero_dossier, medecin_traitant_id, date_entree, date_sortie, diagnostic_entree, diagnostic_sortie,
            histoire_maladie, examen_physique_appareils, resume_syndromique
        } = req.body;

        const existing = await DossierMedical.findOne({ where: { patient_id, structure_id } });
        if (existing) {
            return res.status(400).json({ message: 'Ce patient possède déjà un dossier dans cette structure' });
        }

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && Number(structure_id) !== Number(req.user.structure_id)) {
            return res.status(403).json({ message: 'Accès refusé. Structure invalide.' });
        }

        const dossier = await DossierMedical.create({
            patient_id, structure_id, groupe_sanguin, allergies, antecedents, maladies_chroniques,
            numero_dossier, medecin_traitant_id, date_entree, date_sortie, diagnostic_entree, diagnostic_sortie,
            histoire_maladie, examen_physique_appareils, resume_syndromique
        });

        res.status(201).json(dossier);
    } catch (error) {
        let errorMsg = error.message;
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            errorMsg = error.errors.map(e => e.message).join(', ');
        } else if (error.name === 'SequelizeForeignKeyConstraintError') {
            errorMsg = 'Un identifiant (patient, structure ou médecin) n\'existe pas dans la base de données.';
        } else if (error.name === 'SequelizeDatabaseError') {
            errorMsg = `Erreur de la base de données: ${error.message}`;
        }
        res.status(400).json({ message: errorMsg, error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateDossier = async (req, res) => {
    try {
        const dossier = await DossierMedical.findByPk(req.params.id);
        if (!dossier) return res.status(404).json({ message: 'Dossier non trouvé' });

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && dossier.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        const {
            groupe_sanguin, allergies, antecedents, maladies_chroniques,
            numero_dossier, medecin_traitant_id, date_entree, date_sortie, diagnostic_entree, diagnostic_sortie,
            histoire_maladie, examen_physique_appareils, resume_syndromique
        } = req.body;
        await dossier.update({
            groupe_sanguin, allergies, antecedents, maladies_chroniques,
            numero_dossier, medecin_traitant_id, date_entree, date_sortie, diagnostic_entree, diagnostic_sortie,
            histoire_maladie, examen_physique_appareils, resume_syndromique
        });
        res.json(dossier);
    } catch (error) {
        let errorMsg = error.message;
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            errorMsg = error.errors.map(e => e.message).join(', ');
        } else if (error.name === 'SequelizeForeignKeyConstraintError') {
            errorMsg = 'Un identifiant fourni est invalide.';
        } else if (error.name === 'SequelizeDatabaseError') {
            errorMsg = `Erreur BDD: ${error.message}`;
        }
        res.status(400).json({ message: errorMsg, error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteDossier = async (req, res) => {
    try {
        const dossier = await DossierMedical.findByPk(req.params.id);
        if (!dossier) return res.status(404).json({ message: 'Dossier non trouvé' });

        if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && dossier.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await dossier.destroy();
        res.json({ message: 'Dossier supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
