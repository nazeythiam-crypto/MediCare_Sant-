const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Structure = require('./Structure');
const bcrypt = require('bcryptjs');

const Utilisateur = sequelize.define('Utilisateur', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nom: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    prenom: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(191),
        allowNull: false,
        unique: true
    },
    mot_de_passe: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('admin', 'responsable', 'medecin', 'infirmier', 'radiologue', 'laborantin', 'secretaire', 'patient'),
        allowNull: false
    },
    telephone: {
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
    reset_token: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    reset_token_expires: {
        type: DataTypes.DATE,
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'utilisateurs',
    timestamps: false,
    hooks: {
        beforeCreate: async (user) => {
            if (user.mot_de_passe) {
                const salt = await bcrypt.genSalt(10);
                user.mot_de_passe = await bcrypt.hash(user.mot_de_passe, salt);
            }
        },
        beforeUpdate: async (user) => {
            if (user.changed('mot_de_passe')) {
                const salt = await bcrypt.genSalt(10);
                user.mot_de_passe = await bcrypt.hash(user.mot_de_passe, salt);
            }
        }
    }
});

// Associations
Utilisateur.belongsTo(Structure, { foreignKey: 'structure_id', as: 'structure' });
Structure.hasMany(Utilisateur, { foreignKey: 'structure_id', as: 'utilisateurs' });

module.exports = Utilisateur;
