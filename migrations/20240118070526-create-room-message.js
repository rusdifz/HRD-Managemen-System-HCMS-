'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('room_message', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      type_user: {
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      sender_id: {
        type: Sequelize.INTEGER
      },
      recipent_id: {
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.STRING
      },
      schedule: {
        type: Sequelize.DATE
      },
      status: {
        type: Sequelize.STRING
      },
      is_priority: {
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
    await queryInterface.dropTable('room_message');
  }
};