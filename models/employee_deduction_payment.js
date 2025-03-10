'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class employee_deduction_payment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  employee_deduction_payment.init({
    batch_remuneration_id: DataTypes.STRING,
    employee_id: DataTypes.STRING,
    title: DataTypes.STRING,
    note: DataTypes.STRING,
    amount: DataTypes.STRING,
    is_user: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'employee_deduction_payment',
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
  return employee_deduction_payment;
};