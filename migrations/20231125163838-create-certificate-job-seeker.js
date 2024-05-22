'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('certificate_job_seeker', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      certificate_name: {
        type: Sequelize.STRING
      },
      organizer: {
        type: Sequelize.STRING
      },
      scores: {
        type: Sequelize.STRING
      },
      certificate_year: {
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
    await queryInterface.dropTable('certificate_job_seeker');
  }
};