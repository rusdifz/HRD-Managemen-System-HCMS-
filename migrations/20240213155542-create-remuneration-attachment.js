'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('remuneration_attachment', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      batch_remuneration_id: {
        type: Sequelize.STRING
      },
      files: {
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
    await queryInterface.dropTable('remuneration_attachment');
  }
};