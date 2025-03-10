'use strict';
const {
  Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
  class job_post_benefit extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      job_post_benefit.belongsTo(models.job_post, { foreignKey: 'job_post_id' })
      job_post_benefit.belongsTo(models.master_benefits, { foreignKey: 'benefit_id', as: 'detail_benefit' })
    }
  }
  job_post_benefit.init({
    job_post_id: DataTypes.STRING,
    benefit_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'job_post_benefit',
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
  return job_post_benefit;
};