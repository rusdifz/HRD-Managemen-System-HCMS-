'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class apply_job_schedule_detail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      apply_job_schedule_detail.belongsTo(models.apply_job_schedule, { foreignKey: 'apply_job_schedule_id' })
    }
  }
  apply_job_schedule_detail.init({
    apply_job_schedule_id: DataTypes.STRING,
    date: DataTypes.DATE,
    time: DataTypes.STRING,
    job_seeker_id: DataTypes.INTEGER,
    is_used: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'apply_job_schedule_detail',
    freezeTableName: true
  });
  return apply_job_schedule_detail;
};