'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class master_education extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            master_education.hasMany(models.job_post_education, { foreignKey: 'education_id' })
        }
    }
    master_education.init({
        education_name: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('Active', 'Deactive'),
        },
        job_location_name: DataTypes.STRING,
    }, {
        sequelize,
        modelName: 'master_education',
        freezeTableName: true,
        underscored: true,
    });
    return master_education;
};