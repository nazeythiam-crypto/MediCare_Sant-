const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');
const Structure = require('./Structure');

const Paiement = sequelize.define('Paiement', {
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
    montant: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    mode_paiement: {
        type: DataTypes.ENUM('especes', 'bankily', 'masrvi', 'sedad'),
        allowNull: false
    },
    reference_transaction: {
        type: DataTypes.STRING(191),
        allowNull: true
    },
    date_paiement: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'paiements',
    timestamps: false
});

// Associations
Paiement.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });
Patient.hasMany(Paiement, { foreignKey: 'patient_id', as: 'paiements' });

Paiement.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure' });
Structure.hasMany(Paiement, { foreignKey: 'structure_id', as: 'paiements_recus' });

module.exports = Paiement;
