'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class document_job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      document_job_seeker.belongsTo(models.users, { foreignKey: 'job_seeker_id' })
    }
  }
  document_job_seeker.init({
    job_seeker_id: DataTypes.INTEGER,
    curriculum_vitae: DataTypes.STRING,
    photo: DataTypes.STRING,
    ktp: DataTypes.STRING,
    kk: DataTypes.STRING,
    npwp: DataTypes.STRING,
    bpjs: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'document_job_seeker',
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
  return document_job_seeker;
};