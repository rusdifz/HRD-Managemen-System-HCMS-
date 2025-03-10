'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class remuneration_feedback extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  remuneration_feedback.init({
    batch_remuneration_id: DataTypes.STRING,
    type_feedback: DataTypes.STRING,
    note: DataTypes.STRING,
    admin_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'remuneration_feedback',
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
  return remuneration_feedback;
};