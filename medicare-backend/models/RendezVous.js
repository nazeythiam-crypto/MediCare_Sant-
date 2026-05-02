const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Utilisateur = require('./Utilisateur');
const Structure = require('./Structure');

const RendezVous = sequelize.define('RendezVous', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    patient_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Patient,
            key: 'id'
        }
    },
    medecin_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Utilisateur,
            key: 'id'
        }
    },
    structure_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Structure,
            key: 'id'
        }
    },
    date_heure: {
        type: DataTypes.DATE, // DateTime en MySQL
        allowNull: false
    },
    statut: {
        type: DataTypes.ENUM('confirme', 'annule', 'termine'),
        defaultValue: 'confirme'
    },
    motif: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    notification_envoyee: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'rendez_vous',
    timestamps: false
});

// Associations
RendezVous.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });
Patient.hasMany(RendezVous, { foreignKey: 'patient_id', as: 'rendez_vous' });

RendezVous.belongsTo(Utilisateur, { foreignKey: 'medecin_id', as: 'medecin' });
Utilisateur.hasMany(RendezVous, { foreignKey: 'medecin_id', as: 'rendez_vous_medecin' });

RendezVous.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure' });
Structure.hasMany(RendezVous, { foreignKey: 'structure_id', as: 'rendez_vous' });

module.exports = RendezVous;
