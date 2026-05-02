'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE imageries SET statut = 'terminee' WHERE statut = 'complete';
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE imageries MODIFY statut ENUM('demandee', 'en_cours', 'terminee') DEFAULT 'demandee';
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE imageries SET statut = 'complete' WHERE statut = 'terminee';
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE imageries MODIFY statut ENUM('demandee', 'en_cours', 'complete') DEFAULT 'demandee';
    `);
  }
};
