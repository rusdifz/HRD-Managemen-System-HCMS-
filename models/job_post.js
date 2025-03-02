'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class job_post extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      job_post.hasMany(models.job_post_education, { foreignKey: 'job_post_id', as: 'data_education' })
      job_post.hasMany(models.job_post_benefit, { foreignKey: 'job_post_id', as: 'data_benefit' })
      job_post.belongsTo(models.job_provider, { foreignKey: 'job_provider_id', as: 'data_job_provider' })
      job_post.belongsTo(models.master_job_specialists, { foreignKey: 'job_specialist_id', as: 'data_job_specialist' })
      job_post.belongsTo(models.master_job_locations, { foreignKey: 'job_location_id', as: 'data_job_location' })
      job_post.belongsTo(models.master_job_levels, { foreignKey: 'job_level_id', as: 'data_job_level' })
      job_post.belongsTo(models.master_experiences, { foreignKey: 'experience_id', as: 'data_experience' })
      job_post.hasMany(models.apply_job, { foreignKey: 'job_post_id' })
      // define association here
    }
  }
  job_post.init({
    job_provider_id: DataTypes.STRING,
    job_title: DataTypes.STRING,
    job_type: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    job_level_id: DataTypes.INTEGER,
    number_of_candidates: DataTypes.STRING,
    job_specialist_id: DataTypes.INTEGER,
    job_location_id: DataTypes.INTEGER,
    experience_id: DataTypes.INTEGER,
    workplace_type: DataTypes.STRING,
    start_from_salary: DataTypes.STRING,
    end_from_salary: DataTypes.STRING,
    description: DataTypes.STRING(2000),
    start_post: DataTypes.DATE,
    closed_post: DataTypes.DATE,
    status_approve: DataTypes.STRING,
    drafting: DataTypes.STRING,
    status_active: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'job_post',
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
  return job_post;
};