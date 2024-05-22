'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quantitative_score extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  quantitative_score.init({
    job_post_id: DataTypes.STRING,
    job_seeker_id: DataTypes.INTEGER,
    quantitative_score: DataTypes.STRING,
    notes: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'quantitative_score',
    freezeTableName: true
  });
  return quantitative_score;
};