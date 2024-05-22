'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('remuneration_simulation', {
      id: {
        allowNull: false,
        // autoIncrement: true,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      batch_remuneration_id: {
        type: Sequelize.STRING
      },
      budget_this_month: {
        type: Sequelize.STRING
      },
      budget_count_contract: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('remuneration_simulation');
  }
};