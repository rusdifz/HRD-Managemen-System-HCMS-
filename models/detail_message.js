'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class detail_message extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  detail_message.init({
    room_message_id: DataTypes.INTEGER,
    sender_id: DataTypes.INTEGER,
    opening_text: DataTypes.STRING,
    main_text: DataTypes.STRING,
    closing_text: DataTypes.STRING,
    file: DataTypes.STRING,
    is_read: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'detail_message',
    freezeTableName: true
  });
  return detail_message;
};