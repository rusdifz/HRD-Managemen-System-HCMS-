'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('freetest_modul', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_provider_id: {
        type: Sequelize.STRING
      },
      modul_name: {
        type: Sequelize.STRING
      },
      active: {
        type: Sequelize.ENUM,
        values: [
          'Active',
          'Unactive',
        ],
        defaultValue: 'Unactive'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      deletedAt: {
        type: Sequelize.DATE
      },
      job_specialist_id: {
        type: Sequelize.INTEGER
      },

    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('freetest_modul');
  }
};