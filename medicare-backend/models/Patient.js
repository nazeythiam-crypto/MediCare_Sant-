const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Utilisateur = require('./Utilisateur');
const Structure = require('./Structure');

const Patient = sequelize.define('Patient', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    utilisateur_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: Utilisateur,
            key: 'id'
        }
    },
    date_naissance: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    genre: {
        type: DataTypes.ENUM('M', 'F', 'Autre'),
        allowNull: true
    },
    adresse: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    origine_geographique: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    religion: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    telephone_urgence: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    structure_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Structure,
            key: 'id'
        }
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'patients',
    timestamps: false
});

// Associations
Patient.belongsTo(Utilisateur, { foreignKey: 'utilisateur_id', as: 'utilisateur' });
Utilisateur.hasOne(Patient, { foreignKey: 'utilisateur_id', as: 'patient' });

Patient.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure' });
Structure.hasMany(Patient, { foreignKey: 'structure_id', as: 'patients' });

module.exports = Patient;
