'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class remuneration_detail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      remuneration_detail.belongsTo(models.employee, { foreignKey: 'employee_id', as: 'employee_master' })
    }
  }
  remuneration_detail.init({
    batch_remuneration_id: DataTypes.STRING,
    request_type: DataTypes.STRING,
    employee_id: DataTypes.STRING,
    employee_type: DataTypes.STRING,
    salary: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    job_specialist_id: DataTypes.INTEGER,
    job_level_id: DataTypes.INTEGER,
    process: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'remuneration_detail',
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
  return remuneration_detail;
};