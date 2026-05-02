const Structure = require('../models/Structure');
const Utilisateur = require('../models/Utilisateur');
const Patient = require('../models/Patient');
const { Op } = require('sequelize');

exports.getStats = async (req, res) => {
    try {
        const { role, structure_id } = req.user;

        if (role === 'admin') {
            const [structuresCount, usersCount, patientsCount] = await Promise.all([
                Structure.count(),
                Utilisateur.count({ where: { role: { [Op.ne]: 'patient' } } }),
                Patient.count()
            ]);
            return res.json({
                structures: structuresCount,
                utilisateurs: usersCount,
                patients: patientsCount
            });
        }

        if (role === 'responsable' && structure_id) {
            const [structuresCount, usersCount, patientsCount] = await Promise.all([
                Structure.count({ where: { id: structure_id } }),
                Utilisateur.count({ where: { structure_id } }),
                Patient.count({ where: { structure_id } })
            ]);
            return res.json({
                structures: structuresCount,
                utilisateurs: usersCount,
                patients: patientsCount
            });
        }

        return res.status(403).json({ message: 'Accès refusé' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors du chargement des statistiques', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
