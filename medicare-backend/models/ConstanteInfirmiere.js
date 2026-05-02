const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Utilisateur = require('./Utilisateur');
const Structure = require('./Structure');

const ConstanteInfirmiere = sequelize.define('ConstanteInfirmiere', {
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
    infirmier_id: {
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
    temperature: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: true
    },
    tension_arterielle: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    frequence_cardiaque: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Pouls (battements/min)'
    },
    diurese: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Diurèse (mL/24h ou description)'
    },
    poids: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Poids (kg)'
    },
    taille: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Taille (cm)'
    },
    glycemie: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    date_mesure: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'constantes_infirmieres',
    timestamps: false
});

// Associations
ConstanteInfirmiere.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient', onDelete: 'CASCADE' });
Patient.hasMany(ConstanteInfirmiere, { foreignKey: 'patient_id', as: 'constantes' });

ConstanteInfirmiere.belongsTo(Utilisateur, { foreignKey: 'infirmier_id', as: 'infirmier', onDelete: 'CASCADE' });
Utilisateur.hasMany(ConstanteInfirmiere, { foreignKey: 'infirmier_id', as: 'constantes_prises' });

ConstanteInfirmiere.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure', onDelete: 'CASCADE' });
Structure.hasMany(ConstanteInfirmiere, { foreignKey: 'structure_id', as: 'constantes_infirmieres' });

module.exports = ConstanteInfirmiere;
