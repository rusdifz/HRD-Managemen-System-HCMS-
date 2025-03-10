'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class grade_selection extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  grade_selection.init({
    job_post_id: DataTypes.STRING,
    category_id: DataTypes.STRING,
    grade_name: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'grade_selection',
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
  return grade_selection;
};