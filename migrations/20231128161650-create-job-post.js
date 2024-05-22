'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('job_post', {
      id: {
        allowNull: false,
        // autoIncrement: true,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      job_title: {
        type: Sequelize.STRING
      },
      job_type: {
        type: Sequelize.STRING
      },
      start_date: {
        type: Sequelize.DATE
      },
      end_date: {
        type: Sequelize.DATE
      },
      job_level_id: {
        type: Sequelize.INTEGER
      },
      number_of_candidates: {
        type: Sequelize.STRING
      },
      job_specialist_id: {
        type: Sequelize.INTEGER
      },
      job_location_id: {
        type: Sequelize.INTEGER
      },
      experience_id: {
        type: Sequelize.INTEGER
      },
      workplace_type: {
        type: Sequelize.STRING
      },
      start_from_salary: {
        type: Sequelize.STRING
      },
      end_from_salary: {
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.STRING
      },
      start_post: {
        type: Sequelize.DATE
      },
      closed_post: {
        type: Sequelize.DATE
      },
      status_approve: {
        type: Sequelize.STRING
      },
      drafting: {
        type: Sequelize.STRING
      },
      status_active: {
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
    await queryInterface.dropTable('job_post');
  }
};