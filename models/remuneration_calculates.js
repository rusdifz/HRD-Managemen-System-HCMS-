'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class remuneration_calculates extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            // define association here
        }
    }
    remuneration_calculates.init({
        type_calculate: DataTypes.STRING,
        basic_salary: DataTypes.DOUBLE,
        position_allowance: DataTypes.DOUBLE,
        bpjstk_jkk_company: DataTypes.DOUBLE,
        bpjstk_jkm_company: DataTypes.DOUBLE,
        bpjstk_jht_company: DataTypes.DOUBLE,
        bpjstk_jp_company: DataTypes.DOUBLE,
        premi_bpjskes_company: DataTypes.DOUBLE,
        tax_company: DataTypes.DOUBLE,
        bpjstk_jht_employee: DataTypes.DOUBLE,
        bpjstk_jp_employee: DataTypes.DOUBLE,
        premi_bpjskes_employee: DataTypes.DOUBLE,
    }, {
        sequelize,
        modelName: 'remuneration_calculates',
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
    return remuneration_calculates;
};