'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class payslip_history extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      payslip_history.belongsTo(models.employee, { foreignKey: 'employee_id', as: 'data_employee' })
    }
  }
  payslip_history.init({
    year: DataTypes.STRING(5),
    month: DataTypes.STRING(20),
    job_provider_id: DataTypes.STRING,
    employee_id: DataTypes.STRING,
    file: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'payslip_history',
    freezeTableName: true
  });
  return payslip_history;
};