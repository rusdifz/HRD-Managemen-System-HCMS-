'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('experience_job_seeker', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      department: {
        type: Sequelize.STRING
      },
      company_name: {
        type: Sequelize.STRING
      },
      employment_contract: {
        type: Sequelize.STRING
      },
      start_working: {
        type: Sequelize.DATE
      },
      end_working: {
        type: Sequelize.DATE
      },
      location: {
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
    await queryInterface.dropTable('experience_job_seeker');
  }
};