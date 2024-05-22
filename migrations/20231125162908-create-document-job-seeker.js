'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('document_job_seeker', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      job_seeker_id: {
        type: Sequelize.INTEGER
      },
      curriculum_vitae: {
        type: Sequelize.STRING
      },
      photo: {
        type: Sequelize.STRING
      },
      ktp: {
        type: Sequelize.STRING
      },
      kk: {
        type: Sequelize.STRING
      },
      npwp: {
        type: Sequelize.STRING
      },
      bpjs: {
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
    await queryInterface.dropTable('document_job_seeker');
  }
};