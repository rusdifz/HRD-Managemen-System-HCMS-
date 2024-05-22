'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class freetest_question extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // freetest_question.belongsTo(models.freetest_modul, { foreignKey: 'pretest_modul_detail_id' })
      freetest_question.belongsTo(models.pretest_modul_detail, { foreignKey: 'pretest_modul_detail_id' })
      freetest_question.hasMany(models.apply_job_answer, { foreignKey: 'pretest_question_id', as: 'data_answer' })
    }
  }
  freetest_question.init({
    pretest_modul_detail_id: DataTypes.STRING,
    question: DataTypes.STRING,
    deletedAt: DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'freetest_question',
    freezeTableName: true
  });
  return freetest_question;
};