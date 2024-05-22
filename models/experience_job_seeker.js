'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class experience_job_seeker extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      experience_job_seeker.belongsTo(models.users, { foreignKey: 'job_seeker_id' })
    }
  }
  experience_job_seeker.init({
    job_seeker_id: DataTypes.INTEGER,
    department: DataTypes.STRING,
    company_name: DataTypes.STRING,
    employment_contract: DataTypes.STRING,
    start_working: DataTypes.DATE,
    end_working: DataTypes.DATE,
    location: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'experience_job_seeker',
    freezeTableName: true
  });
  return experience_job_seeker;
};