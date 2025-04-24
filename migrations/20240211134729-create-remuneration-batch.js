'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('remuneration_batch', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      bacth_name: {
        type: Sequelize.STRING
      },
      member_jobprovider_id: {
        type: Sequelize.INTEGER
      },
      is_status: {
        type: Sequelize.STRING
      },
      files: {
        type: Sequelize.STRING
      },
      note: {
        type: Sequelize.STRING
      },
      is_revised: {
        type: Sequelize.STRING(15)
      },
      type_setting_document: {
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
    await queryInterface.dropTable('remuneration_batch');
  }
};