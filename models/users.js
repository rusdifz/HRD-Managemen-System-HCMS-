'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class users extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            users.hasMany(models.experience_job_seeker, { foreignKey: 'job_seeker_id', as: 'data_experience' })
            users.hasMany(models.education_job_seeker, { foreignKey: 'job_seeker_id', as: 'data_education' })
            users.hasMany(models.certificate_job_seeker, { foreignKey: 'job_seeker_id', as: 'data_certificate' })
            users.hasMany(models.document_job_seeker, { foreignKey: 'job_seeker_id', as: 'data_document' })
            users.hasMany(models.job_seeker, { foreignKey: 'user_id', as: 'data_job_seeker' })
            users.hasMany(models.employee, { foreignKey: 'job_seeker_id' })
            // users.belongsTo(models.apply_job, { foreignKey: 'job_seeker_id' })
        }
    }
    users.init({
        name: DataTypes.STRING(191),
        email: DataTypes.STRING(191),
        email_verified_at: DataTypes.DATE,
        password: DataTypes.STRING(191),
        remember_token: DataTypes.STRING(100),
        role: DataTypes.STRING(191),
        job_provider_id: DataTypes.STRING,
        mitra_id: DataTypes.STRING,
        photo: DataTypes.STRING,
        is_status: DataTypes.STRING,
    }, {
        sequelize,
        modelName: 'users',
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
    return users;
};