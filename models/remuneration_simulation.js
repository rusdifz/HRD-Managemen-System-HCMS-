'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class remuneration_simulation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  remuneration_simulation.init({
    job_provider_id: DataTypes.STRING,
    batch_remuneration_id: DataTypes.STRING,
    budget_this_month: DataTypes.STRING,
    budget_count_contract: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'remuneration_simulation',
    freezeTableName: true
  });
  return remuneration_simulation;
};