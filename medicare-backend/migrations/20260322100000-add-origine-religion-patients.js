'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('patients', 'origine_geographique', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addColumn('patients', 'religion', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('patients', 'origine_geographique');
    await queryInterface.removeColumn('patients', 'religion');
  }
};
