const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Structure = sequelize.define('Structure', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nom: {
        type: DataTypes.STRING(191),
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('cabinet', 'clinique', 'hopital'),
        allowNull: false
    },
    adresse: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    ville: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    telephone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    email: {
        type: DataTypes.STRING(191),
        allowNull: true
    },
    logo: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'structures',
    timestamps: false
});

module.exports = Structure;
