'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class pretest_modul_detail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // pretest_modul_detail.hasMany(models.freetest_modul, { foreignKey: 'pretest_modul_id', as: 'data_modul' })
      pretest_modul_detail.hasMany(models.freetest_question, { foreignKey: 'pretest_modul_detail_id', as: 'data_question' })
      pretest_modul_detail.belongsTo(models.master_category, { foreignKey: 'category_id', as: 'data_category_modul' })
      pretest_modul_detail.hasMany(models.pretest_modul_detail_used, { foreignKey: 'pretest_modul_detail' })
      pretest_modul_detail.belongsTo(models.freetest_modul, { foreignKey: 'pretest_modul_id' })
    }
  }
  pretest_modul_detail.init({
    pretest_modul_id: DataTypes.STRING,
    category_id: DataTypes.STRING,
    type: DataTypes.STRING,
    title_test: DataTypes.STRING,
    instructions: DataTypes.STRING(2000),
    logo: DataTypes.STRING,
    duration: DataTypes.STRING,
    deadline: DataTypes.DATE,
    active: DataTypes.STRING,
    deletedAt: DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'pretest_modul_detail',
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
  return pretest_modul_detail;
};