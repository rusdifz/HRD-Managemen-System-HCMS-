'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class education_job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      education_job_seeker.belongsTo(models.users, { foreignKey: 'job_seeker_id' })
    }
  }
  education_job_seeker.init({
    job_seeker_id: DataTypes.INTEGER,
    institute_name: DataTypes.STRING,
    degree: DataTypes.STRING,
    education_program: DataTypes.STRING,
    start_study: DataTypes.DATE,
    end_study: DataTypes.DATE,
    ipk: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'education_job_seeker',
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
  return education_job_seeker;
};