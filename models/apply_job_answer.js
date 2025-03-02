'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class apply_job_answer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      apply_job_answer.belongsTo(models.pretest_modul_detail, { foreignKey: 'pretest_modul_detail_id' })
      apply_job_answer.belongsTo(models.freetest_question, { foreignKey: 'pretest_question_id' })
    }
  }
  apply_job_answer.init({
    job_seeker_id: DataTypes.INTEGER,
    apply_job_id: DataTypes.STRING,
    job_post_id: DataTypes.STRING,
    pretest_modul_detail_id: DataTypes.STRING,
    pretest_question_id: DataTypes.STRING,
    answer: DataTypes.STRING,
    file: DataTypes.STRING,
    duration: DataTypes.STRING,
    scoring: DataTypes.INTEGER,
    job_specialist_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'apply_job_answer',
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
  return apply_job_answer;
};