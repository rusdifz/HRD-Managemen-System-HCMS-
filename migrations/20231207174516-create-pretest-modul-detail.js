'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pretest_modul_detail', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      pretest_modul_id: {
        type: Sequelize.STRING
      },
      category_id: {
        type: Sequelize.STRING
      },
      type: {
        type: Sequelize.STRING
      },
      title_test: {
        type: Sequelize.STRING
      },
      instructions: {
        type: Sequelize.STRING(2000)
      },
      logo: {
        type: Sequelize.STRING
      },
      duration: {
        type: Sequelize.STRING
      },
      deadline: {
        type: Sequelize.DATE
      },
      active: {
        type: Sequelize.STRING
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
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pretest_modul_detail');
  }
};