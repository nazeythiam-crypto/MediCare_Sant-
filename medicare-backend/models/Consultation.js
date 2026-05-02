const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const RendezVous = require('./RendezVous');
const DossierMedical = require('./DossierMedical');

const Consultation = sequelize.define('Consultation', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    rendez_vous_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: RendezVous,
            key: 'id'
        }
    },
    dossier_medical_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: DossierMedical,
            key: 'id'
        }
    },
    diagnostic: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    observations: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    ordonnance: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    date_consultation: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'consultations',
    timestamps: false
});

// Associations
Consultation.belongsTo(RendezVous, { foreignKey: 'rendez_vous_id', as: 'rendez_vous', onDelete: 'CASCADE' });
RendezVous.hasOne(Consultation, { foreignKey: 'rendez_vous_id', as: 'consultation' });

Consultation.belongsTo(DossierMedical, { foreignKey: 'dossier_medical_id', as: 'dossier_medical', onDelete: 'CASCADE' });
DossierMedical.hasMany(Consultation, { foreignKey: 'dossier_medical_id', as: 'consultations' });

module.exports = Consultation;
