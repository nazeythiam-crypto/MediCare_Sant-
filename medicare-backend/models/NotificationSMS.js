const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Patient = require('./Patient');

const NotificationSMS = sequelize.define('NotificationSMS', {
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
    type: {
        type: DataTypes.ENUM('confirmation', 'rappel', 'resultat', 'annulation'),
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    date_envoi: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    statut: {
        type: DataTypes.ENUM('envoye', 'echoue'),
        defaultValue: 'envoye'
    }
}, {
    tableName: 'notifications_sms',
    timestamps: false
});

// Associations
NotificationSMS.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });
Patient.hasMany(NotificationSMS, { foreignKey: 'patient_id', as: 'notifications' });

module.exports = NotificationSMS;
