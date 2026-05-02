const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Utilisateur = require('../models/Utilisateur');
const Patient = require('../models/Patient');
const Structure = require('../models/Structure');
const authConfig = require('../config/auth');
const { validateRegistration, validateLogin, validatePasswordStrength } = require('../utils/validation');
const sendEmail = require('../utils/email');
const crypto = require('crypto');
const logger = require('../utils/logger');

const generateToken = (id, role, email, structure_id) => {
    return jwt.sign({ id, role, email, structure_id }, authConfig.jwtSecret, {
        expiresIn: authConfig.jwtExpiration,
    });
};

exports.register = async (req, res) => {
    try {
        const { nom, prenom, email, mot_de_passe, telephone } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        // validation
        const validation = validateRegistration({ nom, prenom, email: normalizedEmail, mot_de_passe, role: 'patient', telephone });
        if (!validation.valid) {
            return res.status(400).json({ message: validation.errors.join(', ') });
        }

        const userExists = await Utilisateur.findOne({ where: { email: normalizedEmail } });
        if (userExists) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        // create user (hook in model will hash mot_de_passe)
        const utilisateur = await Utilisateur.create({
            nom,
            prenom,
            email: normalizedEmail,
            mot_de_passe,
            role: 'patient',
            telephone,
            structure_id: null // patients choose later
        });
        // Créer l'enregistrement Patient pour que le patient puisse prendre des RDV
        await Patient.create({ utilisateur_id: utilisateur.id });
        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            utilisateur: {
                id: utilisateur.id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                role: utilisateur.role
            }
        });
    } catch (error) {
        logger.error('Register error: ' + (error.message || error));
        res.status(500).json({
            message: 'Erreur lors de l\'inscription',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, mot_de_passe } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        // validation
        const validation = validateLogin({ email: normalizedEmail, mot_de_passe });
        if (!validation.valid) {
            return res.status(400).json({ message: validation.errors.join(', ') });
        }

        const utilisateur = await Utilisateur.findOne({
            where: { email: normalizedEmail },
            include: [{ model: Structure, as: 'structure' }]
        });

        if (!utilisateur) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
        }

        const isMatch = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
        if (!isMatch) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
        }

        const token = generateToken(utilisateur.id, utilisateur.role, utilisateur.email, utilisateur.structure_id);

        res.json({
            message: 'Connexion réussie',
            token,
            utilisateur: {
                id: utilisateur.id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                role: utilisateur.role,
                structure: utilisateur.structure ? utilisateur.structure.nom : null
            }
        });
    } catch (error) {
        logger.error('Login error: ' + (error.message || error));
        res.status(500).json({
            message: 'Erreur lors de la connexion',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.getMe = async (req, res) => {
    try {
        const utilisateur = await Utilisateur.findByPk(req.user.id, {
            attributes: { exclude: ['mot_de_passe'] },
            include: [{ model: Structure, as: 'structure' }]
        });

        if (!utilisateur) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.json(utilisateur);
    } catch (error) {
        logger.error('Get me error: ' + (error.message || error));
        res.status(500).json({
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await Utilisateur.findOne({ where: { email } });
        
        if (!user) {
            // Pour des raisons de sécurité, ne pas révéler que l'email n'existe pas
            return res.json({ message: 'Si cet email existe, un code de réinitialisation a été envoyé.' });
        }

        // Générer un OTP à 6 chiffres
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Hasher l'OTP pour la base de données (sécurité)
        const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
        
        // Expiration dans 10 minutes
        const expiresIn = new Date(Date.now() + 10 * 60 * 1000);

        await user.update({
            reset_token: hashedOtp,
            reset_token_expires: expiresIn
        });

        // Envoyer l'email
        const message = `
            <h1>Réinitialisation de mot de passe</h1>
            <p>Vous avez demandé à réinitialiser votre mot de passe pour MediCare Santé.</p>
            <p>Voici votre code de vérification : <strong>${otp}</strong></p>
            <p>Ce code est valable pendant 10 minutes.</p>
            <p>Si vous n'avez pas fait cette demande, veuillez ignorer cet email.</p>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Réinitialisation de votre mot de passe - MediCare Santé',
                html: message
            });
            res.json({ message: 'Un code de réinitialisation a été envoyé à votre adresse email.' });
        } catch (err) {
            // Si l'envoi échoue, nettoyer le token
            await user.update({ reset_token: null, reset_token_expires: null });
            return res.status(500).json({ message: 'Erreur lors de l\'envoi de l\'email.' });
        }

    } catch (error) {
        logger.error('Forgot password error: ' + (error.message || error));
        res.status(500).json({
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, nouveau_mot_de_passe } = req.body;

        const passwordValidation = validatePasswordStrength(nouveau_mot_de_passe);
        if (!passwordValidation.valid) {
            return res.status(400).json({ message: passwordValidation.message });
        }

        const user = await Utilisateur.findOne({ where: { email } });
        
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        // Hasher l'OTP reçu pour le comparer
        const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

        if (user.reset_token !== hashedOtp) {
            return res.status(400).json({ message: 'Code invalide.' });
        }

        if (user.reset_token_expires < new Date()) {
            return res.status(400).json({ message: 'Le code a expiré.' });
        }

        // Le hook beforeSave hachera le mot de passe automatiquement si on utilise .update
        await user.update({ 
            mot_de_passe: nouveau_mot_de_passe,
            reset_token: null,
            reset_token_expires: null 
        });
        
        res.json({ message: 'Mot de passe réinitialisé avec succès.' });
    } catch (error) {
        logger.error('Reset password error: ' + (error.message || error));
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
