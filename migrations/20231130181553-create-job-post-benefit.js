'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('job_post_benefit', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_post_id: {
        type: Sequelize.STRING
      },
      benefit_id: {
        type: Sequelize.INTEGER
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
    await queryInterface.dropTable('job_post_benefit');
  }
};