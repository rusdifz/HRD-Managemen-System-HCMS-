'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      registration_number_employees: {
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      job_level_id: {
        type: Sequelize.INTEGER
      },
      job_specialist_id: {
        type: Sequelize.INTEGER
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
      selection_type: {
        type: Sequelize.STRING
      },
      new_hiring: {
        type: Sequelize.STRING
      },
      is_active: {
        type: Sequelize.STRING
      },
      job_post_id: {
        type: Sequelize.STRING
      },
      ptkp_status: {
        type: Sequelize.STRING
      },
      company_registration_number: {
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
    await queryInterface.dropTable('employee');
  }
};