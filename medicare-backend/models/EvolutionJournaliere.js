const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const DossierMedical = require('./DossierMedical');
const Utilisateur = require('./Utilisateur');

const EvolutionJournaliere = sequelize.define('EvolutionJournaliere', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    dossier_medical_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: DossierMedical,
            key: 'id'
        }
    },
    date_evolution: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: 'Date du jour pour l\'évolution'
    },
    contenu: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Notes d\'évolution journalière'
    },
    auteur_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Utilisateur,
            key: 'id'
        }
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'evolutions_journalieres',
    timestamps: false,
    indexes: [
        { fields: ['dossier_medical_id', 'date_evolution'] }
    ]
});

EvolutionJournaliere.belongsTo(DossierMedical, { foreignKey: 'dossier_medical_id', as: 'dossier_medical', onDelete: 'CASCADE' });
DossierMedical.hasMany(EvolutionJournaliere, { foreignKey: 'dossier_medical_id', as: 'evolutions_journalieres' });

EvolutionJournaliere.belongsTo(Utilisateur, { foreignKey: 'auteur_id', as: 'auteur' });
Utilisateur.hasMany(EvolutionJournaliere, { foreignKey: 'auteur_id', as: 'evolutions_redugees' });

module.exports = EvolutionJournaliere;
