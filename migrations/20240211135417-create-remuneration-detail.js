'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('remuneration_detail', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      batch_remuneration_id: {
        type: Sequelize.STRING
      },
      request_type: {
        type: Sequelize.STRING
      },
      employee_id: {
        type: Sequelize.STRING
      },
      employee_type: {
        type: Sequelize.STRING
      },
      salary: {
        type: Sequelize.STRING
      },
      start_date: {
        type: Sequelize.DATE
      },
      end_date: {
        type: Sequelize.DATE
      },
      job_specialist_id: {
        type: Sequelize.INTEGER
      },
      job_level_id: {
        type: Sequelize.INTEGER
      },
      process: {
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
    await queryInterface.dropTable('remuneration_detail');
  }
};