'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class certificate_job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      certificate_job_seeker.belongsTo(models.users, { foreignKey: 'job_seeker_id' })
    }
  }
  certificate_job_seeker.init({
    job_seeker_id: DataTypes.INTEGER,
    certificate_name: DataTypes.STRING,
    organizer: DataTypes.STRING,
    scores: DataTypes.STRING,
    certificate_year: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'certificate_job_seeker',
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
  return certificate_job_seeker;
};