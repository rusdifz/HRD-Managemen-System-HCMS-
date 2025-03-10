'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class pretest_modul_detail_used extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      pretest_modul_detail_used.belongsTo(models.pretest_modul_detail, { foreignKey: 'pretest_modul_detail', as: 'data_modul_detail' })
    }
  }
  pretest_modul_detail_used.init({
    job_post_id: DataTypes.STRING,
    job_provider_id: DataTypes.STRING,
    category_id: DataTypes.STRING,
    pretest_modul_detail: DataTypes.STRING,
    job_specialist_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'pretest_modul_detail_used',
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
  return pretest_modul_detail_used;
};