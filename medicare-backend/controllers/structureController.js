const Structure = require('../models/Structure');

exports.getStructures = async (req, res) => {
    try {
        let structures;
        if (req.user.role === 'responsable' && req.user.structure_id) {
            structures = await Structure.findAll({ where: { id: req.user.structure_id } });
        } else {
            structures = await Structure.findAll();
        }
        res.json(structures);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des structures', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.getStructureById = async (req, res) => {
    try {
        const structure = await Structure.findByPk(req.params.id);
        if (!structure) {
            return res.status(404).json({ message: 'Structure non trouvée' });
        }
        res.json(structure);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.createStructure = async (req, res) => {
    try {
        const { nom, type, adresse, ville, telephone, email, logo } = req.body;
        const structure = await Structure.create({ nom, type, adresse, ville, telephone, email, logo });
        res.status(201).json(structure);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la création de la structure', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.updateStructure = async (req, res) => {
    try {
        const structure = await Structure.findByPk(req.params.id);
        if (!structure) {
            return res.status(404).json({ message: 'Structure non trouvée' });
        }
        if (req.user.role === 'responsable' && structure.id !== req.user.structure_id) {
            return res.status(403).json({ message: 'Vous ne pouvez modifier que votre structure' });
        }

        await structure.update(req.body);
        res.json(structure);
    } catch (error) {
        res.status(400).json({ message: 'Erreur lors de la mise à jour', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};

exports.deleteStructure = async (req, res) => {
    try {
        const structure = await Structure.findByPk(req.params.id);
        if (!structure) {
            return res.status(404).json({ message: 'Structure non trouvée' });
        }

        await structure.destroy();
        res.json({ message: 'Structure supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
    }
};
