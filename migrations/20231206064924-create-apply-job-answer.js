'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('apply_job_answer', {
      id: {
        allowNull: false,
        // autoIncrement: true,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      apply_job_id: {
        type: Sequelize.STRING
      },
      job_post_id: {
        type: Sequelize.STRING
      },
      pretest_modul_detail_id: {
        type: Sequelize.STRING
      },
      pretest_question_id: {
        type: Sequelize.STRING
      },
      answer: {
        type: Sequelize.STRING
      },
      file: {
        type: Sequelize.STRING
      },
      duration: {
        type: Sequelize.STRING
      },
      scoring: {
        type: Sequelize.INTEGER
      },
      duration: {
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
    await queryInterface.dropTable('apply_job_answer');
  }
};