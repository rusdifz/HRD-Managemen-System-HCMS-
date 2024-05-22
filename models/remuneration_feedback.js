'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class remuneration_feedback extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  remuneration_feedback.init({
    batch_remuneration_id: DataTypes.STRING,
    type_feedback: DataTypes.STRING,
    note: DataTypes.STRING,
    admin_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'remuneration_feedback',
    freezeTableName: true
  });
  return remuneration_feedback;
};