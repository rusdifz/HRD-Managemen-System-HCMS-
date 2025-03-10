'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class blast_notifications extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {

        }
    }
    blast_notifications.init({
        recipent_id: DataTypes.STRING,
        sender_id: DataTypes.STRING,
        type_user: DataTypes.STRING,
        title: DataTypes.STRING,
        content: DataTypes.STRING,
        date: DataTypes.DATE,
        is_read: DataTypes.STRING
    }, {
        sequelize,
        modelName: 'blast_notifications',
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
    return blast_notifications;
};