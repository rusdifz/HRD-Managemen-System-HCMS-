'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class master_experiences extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            master_experiences.hasMany(models.job_post, { foreignKey: 'experience_id' })
        }
    }
    master_experiences.init({
        experience_name: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('Active', 'Deactive'),
        },
        job_location_name: DataTypes.STRING,
    }, {
        sequelize,
        modelName: 'master_experiences',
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
    return master_experiences;
};