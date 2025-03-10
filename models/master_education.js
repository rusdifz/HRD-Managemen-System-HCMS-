'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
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
    }, {
        sequelize,
        modelName: 'master_education',
        freezeTableName: true,
        underscored: true,
        timestamps: true, // Aktifkan timestamps otomatis
        hooks: {
            beforeCreate: (instance) => {
                instance.created_at = moment().tz('Asia/Jakarta').toDate();
                instance.updated_at = moment().tz('Asia/Jakarta').toDate();
            },
            beforeUpdate: (instance) => {
                instance.updated_at = moment().tz('Asia/Jakarta').toDate();
            }
        }
    });
    return master_education;
};