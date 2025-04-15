'use strict';
const {
    Model
} = require('sequelize');
const moment = require('moment')
module.exports = (sequelize, DataTypes) => {
    class m_d_merge_all_ta extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            // m_d_merge_all_ta.belongsTo(models.job_provider, { foreignKey: 'product_digital_id', as: 'data_product_digital' })
            // m_d_merge_all_ta.belongsTo(models.employee, { foreignKey: 'employee_id', as: 'data_employee' })
        }
    }
    m_d_merge_all_ta.init({
        no: DataTypes.INTEGER,
        tahun: DataTypes.STRING(255),
        bulan: DataTypes.STRING(255),
        jenis_client: DataTypes.STRING(255),
        client: DataTypes.STRING(255),
        skema: DataTypes.STRING(255),
        employment_status: DataTypes.STRING(255),
        nik_metranet: DataTypes.STRING(255),
        name: DataTypes.STRING(255),
        gaji_pokok: DataTypes.DECIMAL(15, 0),
        tunjangan_posisi: DataTypes.DECIMAL(15, 0),
        tunjangan_kompetensi: DataTypes.DECIMAL(15, 0),
        overtime: DataTypes.DECIMAL(15, 0),
        rapel_gaji: DataTypes.DECIMAL(15, 0),
        kompensasi_akhir_kontrak: DataTypes.DECIMAL(15, 0),
        thr: DataTypes.DECIMAL(15, 0),
        performance_bonus: DataTypes.DECIMAL(15, 0),
        lain_lain: DataTypes.DECIMAL(15, 0),
        keterangan_lain_lain: DataTypes.DECIMAL(15, 0),
        potongan_absen: DataTypes.DECIMAL(15, 0),
        pengiriman_fasilitas_kantor: DataTypes.DECIMAL(15, 0),
        other_1: DataTypes.DECIMAL(15, 0),
        other_2: DataTypes.DECIMAL(15, 0),
        premi_karyawan: DataTypes.DECIMAL(15, 0),
        premi_perusahaan: DataTypes.DECIMAL(15, 0),
        jht_karyawan: DataTypes.DECIMAL(15, 0),
        jp_karyawan: DataTypes.DECIMAL(15, 0),
        total_karyawan: DataTypes.DECIMAL(15, 0),
        jkk_perusahaan: DataTypes.DECIMAL(15, 0),
        jht_perusahaan: DataTypes.DECIMAL(15, 0),
        jp_perusahaan: DataTypes.DECIMAL(15, 0),
        jkm_perusahaan: DataTypes.DECIMAL(15, 0),
        total_perusahaan: DataTypes.DECIMAL(15, 0),
        pajak: DataTypes.DECIMAL(15, 0),
        kriling: DataTypes.DECIMAL(15, 0),
        total_allowance: DataTypes.DECIMAL(15, 0),
        total_deduction: DataTypes.DECIMAL(15, 0),
        tanggungan_perusahaan: DataTypes.DECIMAL(15, 0),
        nett_salary: DataTypes.DECIMAL(15, 0),
        total_biaya: DataTypes.DECIMAL(15, 0),
        total_bpjs_perusahaan: DataTypes.DECIMAL(15, 0),
        role: DataTypes.STRING(255),
        product_digital_id: DataTypes.STRING(255)
    }, {
        sequelize,
        modelName: 'm_d_merge_all_ta',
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
    return m_d_merge_all_ta;
};