'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class remuneration_batch extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  remuneration_batch.init({
    job_provider_id: DataTypes.STRING,
    bacth_name: DataTypes.STRING,
    member_jobprovider_id: DataTypes.INTEGER,
    is_status: DataTypes.STRING,
    files: DataTypes.STRING,
    note: DataTypes.STRING,
    is_revised: DataTypes.STRING(15),
  }, {
    sequelize,
    modelName: 'remuneration_batch',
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
  return remuneration_batch;
};