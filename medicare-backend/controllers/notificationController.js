const NotificationSMS = require('../models/NotificationSMS');
const Patient = require('../models/Patient');

exports.getAllNotifications = async (req, res) => {
    try {
        let whereClause = {};
        let patientIncludeWhere;
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            patientIncludeWhere = { structure_id: req.user.structure_id };
        }

        const notifications = await NotificationSMS.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [{
                model: Patient,
                as: 'patient',
                where: patientIncludeWhere,
                required: !!patientIncludeWhere
            }],
            order: [['date_envoi', 'DESC']]
        });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des notifications', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createNotification = async (req, res) => {
    try {
        const { patient_id, type, message } = req.body;

        // 1. Récupérer le patient pour avoir son numéro de téléphone
        const patient = await Patient.findByPk(patient_id);
        if (!patient || !patient.telephone_urgence) {
            return res.status(400).json({ message: 'Patient introuvable ou sans numéro de téléphone valide.' });
        }

        if (
            req.user.structure_id &&
            !['admin', 'responsable'].includes(req.user.role) &&
            patient.structure_id &&
            Number(patient.structure_id) !== Number(req.user.structure_id)
        ) {
            return res.status(403).json({ message: 'Accès refusé pour ce patient (hors structure).' });
        }

        let statutEnvoi = 'echoue';

        // 2. Validation du numéro (Mauritanie : commence par 2, 3 ou 4 et contient 8 chiffres)
        let cleanPhone = patient.telephone_urgence.toString().replace(/\s+/g, '');
        // On enlève le +222 ou 00222 s'il est déjà présent
        let localPhone = cleanPhone.replace(/^(?:\+222|00222)/, '');

        if (!/^[234]\d{7}$/.test(localPhone)) {
            return res.status(400).json({ message: 'Numéro de téléphone invalide. Il doit commencer par 2, 3 ou 4 et contenir 8 chiffres.' });
        }

        const formattedPhone = '+222' + localPhone;

        // 3. Appel à l'API Twilio
        const { sendInternationalSMS } = require('../utils/externalServices');

        const smsResult = await sendInternationalSMS(formattedPhone, message);

        if (smsResult.success) {
            statutEnvoi = 'envoye';
        }

        // 3. Sauvegarder la notification en base
        const notification = await NotificationSMS.create({
            patient_id, type, message, statut: statutEnvoi
        });

        res.status(201).json({
            notification,
            twilio_status: smsResult
        });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de l\'enregistrement de la notification', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
