'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('temporary_countdown', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_post_id: {
        type: Sequelize.STRING
      },
      pretest_modul_detail_id: {
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      start_time: {
        type: Sequelize.DATE
      },
      end_time: {
        type: Sequelize.DATE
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
    await queryInterface.dropTable('temporary_countdown');
  }
};