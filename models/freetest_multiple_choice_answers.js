'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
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
  return freetest_multiple_choice_answers;
};