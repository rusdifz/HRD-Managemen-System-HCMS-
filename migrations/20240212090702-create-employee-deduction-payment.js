'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_deduction_payment', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      batch_remuneration_id: {
        type: Sequelize.STRING
      },
      employee_id: {
        type: Sequelize.STRING
      },
      title: {
        type: Sequelize.STRING
      },
      note: {
        type: Sequelize.STRING
      },
      amount: {
        type: Sequelize.STRING
      },
      is_user: {
        type: Sequelize.STRING
      },
      status: {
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
    await queryInterface.dropTable('employee_deduction_payment');
  }
};