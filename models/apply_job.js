'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class apply_job extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // apply_job.hasMany(models.users, { foreignKey: 'job_seeker_id', as: 'data_job_seeker' })
      apply_job.belongsTo(models.job_post, { foreignKey: 'job_post_id', as: 'data_job_post' })
    }
  }
  apply_job.init({
    job_post_id: DataTypes.STRING,
    job_seeker_id: DataTypes.INTEGER,
    status_step: DataTypes.STRING,
    selection_path: DataTypes.STRING,
    finaly_selection: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'apply_job',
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
  return apply_job;
};