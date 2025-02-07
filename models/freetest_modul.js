'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class freetest_modul extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // freetest_modul.hasMany(models.apply_job_answer, { foreignKey: 'pretest_modul_id', as: 'data_answer' })
      freetest_modul.hasMany(models.pretest_modul_detail, { foreignKey: 'pretest_modul_id', as: 'data_detail_modul' })
      // freetest_modul.belongsTo(models.pretest_modul_detail, { foreignKey: 'pretest_modul_id' })
    }
  }
  freetest_modul.init({
    job_provider_id: DataTypes.STRING,
    modul_name: DataTypes.STRING,
    active: {
      type: DataTypes.ENUM('Active', 'Unactive'),
    },
    deletedAt: DataTypes.DATE,
    job_specialist_id: DataTypes.INTEGER,

  }, {
    sequelize,
    modelName: 'freetest_modul',
    freezeTableName: true
  });
  return freetest_modul;
};