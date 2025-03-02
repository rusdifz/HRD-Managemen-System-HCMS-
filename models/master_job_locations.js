'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class master_job_locations extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            // define association here
            master_job_locations.hasMany(models.job_post, { foreignKey: 'job_location_id' })
        }
    }
    master_job_locations.init({
        job_location_name: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('Active', 'Deactive'),
        },
        job_location_name: DataTypes.STRING,
    }, {
        sequelize,
        modelName: 'master_job_locations',
        freezeTableName: true,
        underscored: true,
        timestamps: true, // Aktifkan timestamps otomatis
        hooks: {
            beforeCreate: (instance) => {
                instance.create_at = moment().tz('Asia/Jakarta').toDate();
                instance.updatedAt = moment().tz('Asia/Jakarta').toDate();
            },
            beforeUpdate: (instance) => {
                instance.updated_at = moment().tz('Asia/Jakarta').toDate();
            }
        }
    });
    return master_job_locations;
};