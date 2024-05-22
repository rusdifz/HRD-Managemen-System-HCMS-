'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('grade_selection_score', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_post_id: {
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      grade_selection_id: {
        type: Sequelize.STRING
      },
      score: {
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
    await queryInterface.dropTable('grade_selection_score');
  }
};