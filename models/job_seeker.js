'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      job_seeker.belongsTo(models.users, { foreignKey: 'user_id' })
    }
  }
  job_seeker.init({
    user_id: DataTypes.INTEGER,
    gender: DataTypes.STRING,
    place_birth: DataTypes.STRING,
    date_birth: DataTypes.DATE,
    linkedin: DataTypes.STRING,
    handphone: DataTypes.STRING,
    residential_address: DataTypes.STRING,
    address_on_identity_card: DataTypes.STRING,
    marital_status: DataTypes.STRING,
    identity_number: DataTypes.STRING,
    npwp_number: DataTypes.STRING,
    bpjskes: DataTypes.STRING,
    bpjstik: DataTypes.STRING,
    bank_account_number: DataTypes.STRING,
    bank_account_name: DataTypes.STRING,
    bank_name: DataTypes.STRING,
    emergency_name: DataTypes.STRING,
    emergency_number: DataTypes.STRING,
    emergency_status: DataTypes.STRING,
    scope: DataTypes.STRING,
    work_position: DataTypes.STRING,
    salary_exspectation: DataTypes.STRING,
    bootcamp: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'job_seeker',
    // underscored: true,
    freezeTableName: true,
    timestamps: true, // Aktifkan timestamps otomatis
    hooks: {
      beforeCreate: (instance) => {
        instance.createdAt = moment().tz('Asia/Jakarta').toDate();
        instance.updatedAt = moment().tz('Asia/Jakarta').toDate();
      },
      beforeUpdate: (instance) => {
        instance.updatedAt = moment().tz('Asia/Jakarta').toDate();
      }
    }
  });
  return job_seeker;
};