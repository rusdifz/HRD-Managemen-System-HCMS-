'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class document_job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      document_job_seeker.belongsTo(models.users, { foreignKey: 'job_seeker_id' })
    }
  }
  document_job_seeker.init({
    job_seeker_id: DataTypes.INTEGER,
    curriculum_vitae: DataTypes.STRING,
    photo: DataTypes.STRING,
    ktp: DataTypes.STRING,
    kk: DataTypes.STRING,
    npwp: DataTypes.STRING,
    bpjs: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'document_job_seeker',
    freezeTableName: true
  });
  return document_job_seeker;
};