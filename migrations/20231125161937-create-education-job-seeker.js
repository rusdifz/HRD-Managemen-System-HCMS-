'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('education_job_seeker', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      institute_name: {
        type: Sequelize.STRING
      },
      degree: {
        type: Sequelize.STRING
      },
      education_program: {
        type: Sequelize.STRING
      },
      start_study: {
        type: Sequelize.DATE
      },
      end_study: {
        type: Sequelize.DATE
      },
      ipk: {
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
    await queryInterface.dropTable('education_job_seeker');
  }
};