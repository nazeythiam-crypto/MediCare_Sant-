const Utilisateur = require('../models/Utilisateur');
const Structure = require('../models/Structure');
const MedecinDisponibilite = require('../models/MedecinDisponibilite');
const sequelize = require('../config/database');
const {
    parseDisponibilitesInput,
    disponibiliteErrorMessage
} = require('../utils/disponibiliteValidation');

exports.createUser = async (req, res) => {
    try {
        const { nom, prenom, email, mot_de_passe, role, telephone, structure_id, disponibilites } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const creatorRole = req.user.role;
        let allowedRoles = [];
        if (creatorRole === 'admin') {
            allowedRoles = ['responsable'];
            if (!structure_id) return res.status(400).json({ message: 'La structure est obligatoire pour un responsable' });
        } else if (creatorRole === 'responsable') {
            allowedRoles = ['medecin', 'secretaire', 'infirmier', 'radiologue', 'laborantin'];
        } else {
            return res.status(403).json({ message: 'Accès non autorisé' });
        }

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({ message: 'Rôle non autorisé pour cette création' });
        }

        let medecinDisponibiliteSlots = null;
        if (role === 'medecin') {
            const parsed = parseDisponibilitesInput(disponibilites);
            if (parsed.error) {
                return res.status(400).json({ message: disponibiliteErrorMessage(parsed.error) });
            }
            if (!parsed.slots?.length) {
                return res.status(400).json({
                    message: 'Au moins une plage de disponibilité est obligatoire pour créer un médecin.'
                });
            }
            medecinDisponibiliteSlots = parsed.slots;
        }

        // Vérifier si l'email existe déjà
        const existingUser = await Utilisateur.findOne({ where: { email: normalizedEmail } });
        if (existingUser) {
            return res.status(400).json({ message: 'Email déjà utilisé' });
        }

        const t = await sequelize.transaction();
        try {
            const user = await Utilisateur.create({
                nom,
                prenom,
                email: normalizedEmail,
                mot_de_passe,
                role,
                telephone,
                structure_id: structure_id || req.user.structure_id
            }, { transaction: t });

            if (role === 'medecin' && medecinDisponibiliteSlots) {
                await MedecinDisponibilite.bulkCreate(
                    medecinDisponibiliteSlots.map((s) => ({ ...s, medecin_id: user.id })),
                    { transaction: t }
                );
            }

            await t.commit();
            res.status(201).json({
                message: 'Utilisateur créé avec succès',
                user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role }
            });
        } catch (err) {
            await t.rollback();
            throw err;
        }
    } catch (error) {
        res.status(400).json({ message: error.message || 'Erreur lors de la création' });
    }
};

exports.getUsersByRole = async (req, res) => {
    try {
        const { role } = req.query;
        
        if (!role) {
            return res.status(400).json({ message: 'Paramètre role requis' });
        }

        const where = { role };
        if (req.user.role !== 'admin' && req.user.structure_id) {
            where.structure_id = req.user.structure_id;
        }

        const users = await Utilisateur.findAll({
            where,
            attributes: { exclude: ['mot_de_passe'] },
            include: [{ model: Structure, as: 'structure', attributes: ['nom', 'type'] }]
        });

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.role === 'responsable' && req.user.structure_id) {
            whereClause = { structure_id: req.user.structure_id };
        } else if (req.user.role === 'admin') {
            whereClause = { role: 'responsable' };
        }
        const users = await Utilisateur.findAll({
            where: Object.keys(whereClause).length ? whereClause : undefined,
            attributes: { exclude: ['mot_de_passe'] },
            include: [{ model: Structure, as: 'structure', attributes: ['nom', 'type'] }]
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await Utilisateur.findByPk(req.params.id, {
            attributes: { exclude: ['mot_de_passe'] },
            include: [{ model: Structure, as: 'structure' }]
        });
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        if (req.user.role === 'admin' && user.role !== 'responsable') {
            return res.status(403).json({ message: 'L\'admin ne peut consulter que les responsables' });
        }
        if (req.user.role === 'responsable' && req.user.structure_id && user.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await Utilisateur.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

        if (req.user.role === 'admin' && user.role !== 'responsable') {
            return res.status(403).json({ message: 'L\'admin ne peut modifier que les responsables' });
        }
        if (req.user.role === 'responsable' && req.user.structure_id && user.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        const { nom, prenom, role, telephone, structure_id } = req.body;
        const updateData = req.user.role === 'admin'
            ? { nom, prenom, telephone, structure_id }
            : { nom, prenom, role, telephone, structure_id: req.user.structure_id };
        await user.update(updateData);
        res.json({ message: 'Utilisateur mis à jour avec succès', user: { id: user.id, nom: user.nom } });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await Utilisateur.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        if (req.user.structure_id && user.structure_id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        if (user.role === 'responsable') {
            return res.status(403).json({ message: 'Impossible de supprimer un responsable depuis ce compte' });
        }

        await user.destroy();
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateOwnProfile = async (req, res) => {
    try {
        const userId = req.user.id; // From auth middleware
        const user = await Utilisateur.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

        // Permettre la modification de champs non sensibles
        const { nom, prenom, telephone, structure_id, email, mot_de_passe } = req.body;

        if (email && email !== user.email) {
            const existing = await Utilisateur.findOne({ where: { email } });
            if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        const updateData = { nom, prenom, telephone };
        if (email) updateData.email = email;
        if (mot_de_passe) {
            if (mot_de_passe.length < 8) return res.status(400).json({ message: 'Le mot de passe doit faire au moins 8 caractères' });
            updateData.mot_de_passe = mot_de_passe;
        }

        // Pour les patients, permettre la modification de structure_id
        if (user.role === 'patient') {
            updateData.structure_id = (structure_id === '' || structure_id === undefined) ? null : structure_id;
        }

        await user.update(updateData);
        res.json({
            message: 'Profil mis à jour avec succès',
            user: { id: user.id, nom: user.nom, prenom: user.prenom, telephone: user.telephone, structure_id: user.structure_id }
        });
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
