const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Utilisateur = require('./Utilisateur');

const MedecinDisponibilite = sequelize.define('MedecinDisponibilite', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    medecin_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Utilisateur, key: 'id' }
    },
    /** 1 = lundi … 7 = dimanche */
    jour_semaine: {
        type: DataTypes.TINYINT,
        allowNull: false
    },
    heure_debut: {
        type: DataTypes.TIME,
        allowNull: false
    },
    heure_fin: {
        type: DataTypes.TIME,
        allowNull: false
    }
}, {
    tableName: 'medecin_disponibilites',
    timestamps: false
});

MedecinDisponibilite.belongsTo(Utilisateur, { foreignKey: 'medecin_id', as: 'medecin' });
Utilisateur.hasMany(MedecinDisponibilite, { foreignKey: 'medecin_id', as: 'disponibilites' });

module.exports = MedecinDisponibilite;
