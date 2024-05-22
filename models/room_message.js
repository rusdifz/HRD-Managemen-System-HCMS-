'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class room_message extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  room_message.init({
    type_user: DataTypes.STRING,
    job_provider_id: DataTypes.STRING,
    sender_id: DataTypes.INTEGER,
    recipent_id: DataTypes.INTEGER,
    title: DataTypes.STRING,
    schedule: DataTypes.DATE,
    status: DataTypes.STRING,
    is_priority: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'room_message',
    freezeTableName: true
  });
  return room_message;
};