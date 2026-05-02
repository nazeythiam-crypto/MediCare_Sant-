const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Utilisateur = require('./Utilisateur');
const Structure = require('./Structure');
const DossierMedical = require('./DossierMedical');
const Consultation = require('./Consultation');

const Analyse = sequelize.define('Analyse', {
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
    dossier_medical_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: DossierMedical,
            key: 'id'
        }
    },
    consultation_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Consultation,
            key: 'id'
        }
    },
    type_analyse: {
        type: DataTypes.STRING(191),
        allowNull: false
    },
    statut: {
        type: DataTypes.ENUM('demandee', 'en_cours', 'terminee'),
        defaultValue: 'demandee'
    },
    resultat: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    commentaire: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    date_demande: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    date_resultat: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'analyses',
    timestamps: false
});

// Associations
Analyse.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient', onDelete: 'CASCADE' });
Patient.hasMany(Analyse, { foreignKey: 'patient_id', as: 'analyses_patient' });

Analyse.belongsTo(Utilisateur, { foreignKey: 'medecin_id', as: 'medecin', onDelete: 'CASCADE' });
Utilisateur.hasMany(Analyse, { foreignKey: 'medecin_id', as: 'analyses_demandees' });

Analyse.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure', onDelete: 'CASCADE' });
Structure.hasMany(Analyse, { foreignKey: 'structure_id', as: 'analyses' });

Analyse.belongsTo(DossierMedical, { foreignKey: 'dossier_medical_id', as: 'dossier_medical', onDelete: 'SET NULL' });
DossierMedical.hasMany(Analyse, { foreignKey: 'dossier_medical_id', as: 'analyses' });

Analyse.belongsTo(Consultation, { foreignKey: 'consultation_id', as: 'consultation', onDelete: 'SET NULL' });
Consultation.hasMany(Analyse, { foreignKey: 'consultation_id', as: 'analyses' });

module.exports = Analyse;
