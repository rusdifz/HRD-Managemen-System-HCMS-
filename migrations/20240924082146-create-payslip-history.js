'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payslip_history', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      year: {
        type: Sequelize.STRING(5)
      },
      month: {
        type: Sequelize.STRING(20)
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      employee_id: {
        type: Sequelize.STRING
      },
      file: {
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
    await queryInterface.dropTable('payslip_history');
  }
};