const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Structure = require('./Structure');
const Utilisateur = require('./Utilisateur');

const DossierMedical = sequelize.define('DossierMedical', {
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
    structure_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Structure,
            key: 'id'
        }
    },
    numero_dossier: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Numéro unique du dossier (ex: STRU-PAT-001)'
    },
    medecin_traitant_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Utilisateur,
            key: 'id'
        }
    },
    date_entree: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        comment: 'Date d\'entrée du patient'
    },
    date_sortie: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        comment: 'Date de sortie du patient'
    },
    diagnostic_entree: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    diagnostic_sortie: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    groupe_sanguin: {
        type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
        allowNull: true
    },
    allergies: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    antecedents: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    maladies_chroniques: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    histoire_maladie: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Histoire de la maladie'
    },
    examen_physique_appareils: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Examen physique des appareils (cardiovasculaire, respiratoire, etc.)'
    },
    resume_syndromique: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    date_creation: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'dossiers_medicaux',
    timestamps: false,
    indexes: [
        { unique: true, fields: ['patient_id', 'structure_id'] } // Un seul dossier par structure par patient
    ]
});

// Associations
DossierMedical.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });
Patient.hasMany(DossierMedical, { foreignKey: 'patient_id', as: 'dossiers' });

DossierMedical.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure' });
Structure.hasMany(DossierMedical, { foreignKey: 'structure_id', as: 'dossiers_medicaux' });

DossierMedical.belongsTo(Utilisateur, { foreignKey: 'medecin_traitant_id', as: 'medecin_traitant' });
Utilisateur.hasMany(DossierMedical, { foreignKey: 'medecin_traitant_id', as: 'dossiers_traites' });

module.exports = DossierMedical;
