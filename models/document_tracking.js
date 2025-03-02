'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class document_tracking extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      document_tracking.belongsTo(models.job_provider, { foreignKey: 'job_provider_id', as: 'datas_job_provider' })
    }
  }
  document_tracking.init({
    job_provider_id: DataTypes.STRING,
    batch_remuneration_id: DataTypes.STRING,
    employee_id: DataTypes.STRING,
    file: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'document_tracking',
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
  return document_tracking;
};