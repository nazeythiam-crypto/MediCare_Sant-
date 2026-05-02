'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('dossiers_medicaux', 'numero_dossier', { type: Sequelize.STRING(50), allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'medecin_traitant_id', { type: Sequelize.INTEGER, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'date_entree', { type: Sequelize.DATEONLY, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'date_sortie', { type: Sequelize.DATEONLY, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'diagnostic_entree', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'diagnostic_sortie', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'histoire_maladie', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'examen_physique_appareils', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('dossiers_medicaux', 'resume_syndromique', { type: Sequelize.TEXT, allowNull: true });

    await queryInterface.addColumn('constantes_infirmieres', 'diurese', { type: Sequelize.STRING(50), allowNull: true });
    await queryInterface.addColumn('constantes_infirmieres', 'poids', { type: Sequelize.DECIMAL(5, 2), allowNull: true });
    await queryInterface.addColumn('constantes_infirmieres', 'taille', { type: Sequelize.DECIMAL(5, 2), allowNull: true });

    await queryInterface.createTable('evolutions_journalieres', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      dossier_medical_id: { type: Sequelize.INTEGER, allowNull: false },
      date_evolution: { type: Sequelize.DATEONLY, allowNull: false },
      contenu: { type: Sequelize.TEXT, allowNull: true },
      auteur_id: { type: Sequelize.INTEGER, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('evolutions_journalieres');
    await queryInterface.removeColumn('constantes_infirmieres', 'taille');
    await queryInterface.removeColumn('constantes_infirmieres', 'poids');
    await queryInterface.removeColumn('constantes_infirmieres', 'diurese');
    await queryInterface.removeColumn('dossiers_medicaux', 'resume_syndromique');
    await queryInterface.removeColumn('dossiers_medicaux', 'examen_physique_appareils');
    await queryInterface.removeColumn('dossiers_medicaux', 'histoire_maladie');
    await queryInterface.removeColumn('dossiers_medicaux', 'diagnostic_sortie');
    await queryInterface.removeColumn('dossiers_medicaux', 'diagnostic_entree');
    await queryInterface.removeColumn('dossiers_medicaux', 'date_sortie');
    await queryInterface.removeColumn('dossiers_medicaux', 'date_entree');
    await queryInterface.removeColumn('dossiers_medicaux', 'medecin_traitant_id');
    await queryInterface.removeColumn('dossiers_medicaux', 'numero_dossier');
  }
};
