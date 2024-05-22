'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class pretest_modul_used extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  pretest_modul_used.init({
    job_provider_id: DataTypes.STRING,
    job_post_id: DataTypes.STRING,
    pretest_modul_id: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'pretest_modul_used',
    freezeTableName: true
  });
  return pretest_modul_used;
};