'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('freetest_multiple_choice_answer', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      freetest_question_id: {
        type: Sequelize.STRING
      },
      alphabet: {
        type: Sequelize.STRING
      },
      text: {
        type: Sequelize.STRING
      },
      is_correction: {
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
    await queryInterface.dropTable('freetest_multiple_choice_answer');
  }
};