'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class remuneration_attachment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  remuneration_attachment.init({
    batch_remuneration_id: DataTypes.STRING,
    files: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'remuneration_attachment',
    freezeTableName: true
  });
  return remuneration_attachment;
};