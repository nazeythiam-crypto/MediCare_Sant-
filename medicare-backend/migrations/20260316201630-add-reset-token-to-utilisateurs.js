'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('utilisateurs', 'reset_token', {
      type: Sequelize.STRING(255),
      allowNull: true
    });
    await queryInterface.addColumn('utilisateurs', 'reset_token_expires', {
      type: Sequelize.DATE,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('utilisateurs', 'reset_token');
    await queryInterface.removeColumn('utilisateurs', 'reset_token_expires');
  }
};
