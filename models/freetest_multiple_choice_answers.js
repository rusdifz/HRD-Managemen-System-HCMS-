'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class freetest_multiple_choice_answers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  freetest_multiple_choice_answers.init({
    freetest_question_id: DataTypes.STRING,
    alphabet: DataTypes.STRING,
    text: DataTypes.STRING,
    is_correction: DataTypes.STRING,
    deletedAt: DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'freetest_multiple_choice_answer',
    freezeTableName: true
  });
  return freetest_multiple_choice_answers;
};