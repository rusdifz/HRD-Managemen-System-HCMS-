'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class master_job_levels extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            master_job_levels.hasMany(models.job_post, { foreignKey: 'job_level_id' })
            master_job_levels.hasMany(models.employee, { foreignKey: 'job_level_id' })
        }
    }
    master_job_levels.init({
        job_level_name: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('Active', 'Deactive'),
        },
    }, {
        sequelize,
        modelName: 'master_job_levels',
        freezeTableName: true,
        underscored: true,
        timestamps: true, // Aktifkan timestamps otomatis
        hooks: {
            beforeCreate: (instance) => {
                instance.created_at = moment().tz('Asia/Jakarta').toDate();
                instance.updatedAt = moment().tz('Asia/Jakarta').toDate();
            },
            beforeUpdate: (instance) => {
                instance.updated_at = moment().tz('Asia/Jakarta').toDate();
            }
        }
    });
    return master_job_levels;
};