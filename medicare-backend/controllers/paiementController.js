const Paiement = require('../models/Paiement');
const Patient = require('../models/Patient');
const Structure = require('../models/Structure');

exports.getAllPaiements = async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord) return res.json([]);
            whereClause.patient_id = patientRecord.id;
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role)) {
            whereClause.structure_id = req.user.structure_id;
        }

        const paiements = await Paiement.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            include: [
                { model: Patient, as: 'patient' },
                { model: Structure, as: 'structure', attributes: ['nom'] }
            ],
            order: [['date_paiement', 'DESC']]
        });
        res.json(paiements);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des paiements', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getPaiementById = async (req, res) => {
    try {
        const paiement = await Paiement.findByPk(req.params.id, {
            include: [
                { model: Patient, as: 'patient' },
                { model: Structure, as: 'structure', attributes: ['nom'] }
            ]
        });
        if (!paiement) return res.status(404).json({ message: 'Paiement non trouvé' });

        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || paiement.patient_id !== patientRecord.id) return res.status(403).json({ message: 'Accès refusé' });
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && paiement.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        res.json(paiement);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createPaiement = async (req, res) => {
    try {
        const { patient_id, structure_id, montant, mode_paiement, reference_transaction, numero_telephone } = req.body;

        // Vérification de sécurité
        if (req.user.role === 'patient') {
            const patientRecord = await Patient.findOne({ where: { utilisateur_id: req.user.id } });
            if (!patientRecord || patientRecord.id != patient_id) {
                return res.status(403).json({ message: 'Action non autorisée : patient_id invalide' });
            }
        } else if (req.user.structure_id && !['admin', 'responsable'].includes(req.user.role) && req.user.structure_id != structure_id) {
            return res.status(403).json({ message: 'Action non autorisée pour cette structure' });
        }

        let txReference = reference_transaction;

        // Si le paiement est Mobile Money et qu'aucune référence n'est fournie (paiement depuis l'application)
        if (mode_paiement !== 'especes' && !reference_transaction) {
            if (!numero_telephone) {
                return res.status(400).json({ message: 'Le numéro de téléphone est requis pour un paiement Mobile Money automatisé.' });
            }

            // Validation du numéro (Mauritanie : commence par 2, 3 ou 4 et contient 8 chiffres)
            let cleanPhone = numero_telephone.toString().replace(/\s+/g, '');
            let localPhone = cleanPhone.replace(/^(?:\+222|00222)/, '');

            if (!/^[234]\d{7}$/.test(localPhone)) {
                return res.status(400).json({ message: 'Numéro de téléphone invalide pour le paiement. Il doit commencer par 2, 3 ou 4 (ex: 4xxxxxxx).' });
            }

            const formattedPhone = '+222' + localPhone;

            const { initiateMobileMoneyPayment } = require('../utils/externalServices');
            const paymentResult = await initiateMobileMoneyPayment(formattedPhone, montant, mode_paiement);

            if (!paymentResult.success) {
                return res.status(400).json({ message: 'Échec de l\'initialisation du paiement Mobile Money', error: paymentResult.error });
            }

            txReference = paymentResult.transaction_id;
            // Dans un vrai système, on mettrait le statut du paiement en 'pending' en attendant le webhook
        }

        const paiement = await Paiement.create({
            patient_id, structure_id, montant, mode_paiement, reference_transaction: txReference
        });

        // Si c'était un paiement automatisé, on renvoie une info supplémentaire pour l'UI
        if (mode_paiement !== 'especes' && !reference_transaction) {
            return res.status(201).json({
                message: `Paiement ${mode_paiement} initié. Veuillez valider sur votre téléphone.`,
                paiement
            });
        }

        res.status(201).json(paiement);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création du paiement', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
