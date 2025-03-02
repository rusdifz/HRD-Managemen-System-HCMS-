'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class job_provide extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      job_provide.hasMany(models.job_post, { foreignKey: 'job_provider_id' })
      job_provide.hasMany(models.document_tracking, { foreignKey: 'job_provider_id' })
      job_provide.hasMany(models.employee, { foreignKey: 'job_provider_id' })
      job_provide.hasMany(models.m_d_merge_all_ta, { foreignKey: 'product_digital_id' })
      // define association here
    }
  }
  job_provide.init({
    name: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'job_provider',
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
  return job_provide;
};