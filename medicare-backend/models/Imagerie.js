const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Utilisateur = require('./Utilisateur');
const Structure = require('./Structure');
const DossierMedical = require('./DossierMedical');
const Consultation = require('./Consultation');

const Imagerie = sequelize.define('Imagerie', {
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
    type_examen: {
        type: DataTypes.ENUM('radiographie', 'echographie', 'scanner', 'irm'),
        allowNull: false
    },
    statut: {
        type: DataTypes.ENUM('demandee', 'en_cours', 'terminee'),
        defaultValue: 'demandee'
    },
    compte_rendu: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    image_url: {
        type: DataTypes.STRING(255),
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
    tableName: 'imageries',
    timestamps: false
});

// Associations
Imagerie.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient', onDelete: 'CASCADE' });
Patient.hasMany(Imagerie, { foreignKey: 'patient_id', as: 'imageries' });

Imagerie.belongsTo(Utilisateur, { foreignKey: 'medecin_id', as: 'medecin', onDelete: 'CASCADE' });
Utilisateur.hasMany(Imagerie, { foreignKey: 'medecin_id', as: 'imageries_demandees' });

Imagerie.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure', onDelete: 'CASCADE' });
Structure.hasMany(Imagerie, { foreignKey: 'structure_id', as: 'imageries' });

Imagerie.belongsTo(DossierMedical, { foreignKey: 'dossier_medical_id', as: 'dossier_medical', onDelete: 'SET NULL' });
DossierMedical.hasMany(Imagerie, { foreignKey: 'dossier_medical_id', as: 'imageries' });

Imagerie.belongsTo(Consultation, { foreignKey: 'consultation_id', as: 'consultation', onDelete: 'SET NULL' });
Consultation.hasMany(Imagerie, { foreignKey: 'consultation_id', as: 'imageries' });

module.exports = Imagerie;
