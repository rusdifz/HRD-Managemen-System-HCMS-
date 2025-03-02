'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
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
  return quantitative_score;
};