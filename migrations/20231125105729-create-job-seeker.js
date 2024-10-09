'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('job_seeker', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      user_id: {
        type: Sequelize.INTEGER
      },
      gender: {
        type: Sequelize.STRING
      },
      place_birth: {
        type: Sequelize.STRING
      },
      date_birth: {
        type: Sequelize.DATE
      },
      linkedin: {
        type: Sequelize.STRING
      },
      handphone: {
        type: Sequelize.STRING
      },
      residential_address: {
        type: Sequelize.STRING
      },
      address_on_identity_card: {
        type: Sequelize.STRING
      },
      marital_status: {
        type: Sequelize.STRING
      },
      identity_number: {
        type: Sequelize.STRING
      },
      npwp_number: {
        type: Sequelize.STRING
      },
      bpjskes: {
        type: Sequelize.STRING
      },
      bpjstik: {
        type: Sequelize.STRING
      },
      bank_account_number: {
        type: Sequelize.STRING
      },
      bank_account_name: {
        type: Sequelize.STRING
      },
      bank_name: {
        type: Sequelize.STRING
      },
      emergency_name: {
        type: Sequelize.STRING
      },
      emergency_number: {
        type: Sequelize.STRING
      },
      emergency_status: {
        type: Sequelize.STRING
      },
      scope: {
        type: Sequelize.STRING
      },
      work_position: {
        type: Sequelize.STRING
      },
      salary_exspectation: {
        type: Sequelize.STRING
      },
      bootcamp: {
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
    await queryInterface.dropTable('job_seeker');
  }
};