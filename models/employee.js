'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class employee extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      employee.belongsTo(models.users, { foreignKey: 'job_seeker_id', as: 'employee_data' })
      employee.belongsTo(models.master_job_levels, { foreignKey: 'job_level_id', as: 'job_level' })
      employee.belongsTo(models.job_provider, { foreignKey: 'job_provider_id', as: 'job_provider_data' })
      employee.belongsTo(models.master_job_specialists, { foreignKey: 'job_specialist_id', as: 'job_specialist' })
      employee.hasMany(models.remuneration_detail, { foreignKey: 'employee_id' })
      employee.hasMany(models.m_d_merge_all_ta, { foreignKey: 'employee_id' })
      employee.hasMany(models.payslip_history, { foreignKey: 'employee_id' })
    }
  }
  employee.init({
    registration_number_employees: DataTypes.STRING,
    job_provider_id: DataTypes.STRING,
    job_seeker_id: DataTypes.BIGINT,
    job_level_id: DataTypes.INTEGER,
    job_specialist_id: DataTypes.INTEGER,
    employee_type: DataTypes.STRING,
    salary: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    selection_type: DataTypes.STRING,
    new_hiring: DataTypes.STRING,
    is_active: DataTypes.STRING,
    job_post_id: DataTypes.STRING,
    ptkp_status: DataTypes.STRING,
    company_registration_number: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'employee',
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
  return employee;
};