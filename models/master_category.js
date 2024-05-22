'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class master_category extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      master_category.hasMany(models.pretest_modul_detail, { foreignKey: 'category_id' })
    }
  }
  master_category.init({
    category_name: DataTypes.STRING,
    type: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'master_category',
    freezeTableName: true
  });
  return master_category;
};