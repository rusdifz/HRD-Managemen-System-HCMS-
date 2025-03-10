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
            m_d_merge_all_ta.belongsTo(models.job_provider, { foreignKey: 'product_digital_id', as: 'data_product_digital' })
            m_d_merge_all_ta.belongsTo(models.employee, { foreignKey: 'employee_id', as: 'data_employee' })
        }
    }
    m_d_merge_all_ta.init({
        user_id: DataTypes.STRING(191),
        tahun: DataTypes.STRING(191),
        bulan: DataTypes.STRING(191),
        jenis_client: DataTypes.STRING(191),
        client: DataTypes.STRING(191),
        product_digital_id: DataTypes.STRING(191),
        skema: DataTypes.STRING(191),
        employment_status: DataTypes.STRING(191),
        nik_metranet: DataTypes.STRING(191),
        employee_id: DataTypes.STRING(191),
        role: DataTypes.STRING(191),
        gaji_pokok: DataTypes.DECIMAL(15, 2),
        tunjangan_posisi: DataTypes.DECIMAL(15, 2),
        overtime: DataTypes.DECIMAL(15, 2),
        rapel: DataTypes.DECIMAL(15, 2),
        kompensasi_akhir_kontrak: DataTypes.DECIMAL(15, 2),
        thr: DataTypes.DECIMAL(15, 2),
        bonus: DataTypes.DECIMAL(15, 2),
        lain_lain: DataTypes.DECIMAL(15, 2),
        pajak: DataTypes.DECIMAL(15, 2),
        total_1: DataTypes.DECIMAL(15, 2),
        potongan_absen: DataTypes.DECIMAL(15, 2),
        pengiriman_fasilitas_kantor: DataTypes.DECIMAL(15, 2),
        kliring: DataTypes.DECIMAL(15, 2),
        keterangan_lain_lain: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jht_2_00: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jp_1_00: DataTypes.DECIMAL(15, 2),
        total_iuran_bpstk_karyawan: DataTypes.DECIMAL(15, 2),
        premi_bpjskes: DataTypes.DECIMAL(15, 2),
        total_2: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jkk_0_24: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jkm_0_30: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jht_3_70: DataTypes.DECIMAL(15, 2),
        bpjstk_iuran_jp_2_00: DataTypes.DECIMAL(15, 2),
        premi_bpjskes_2: DataTypes.DECIMAL(15, 2),
        total_iuran_bpstk_perusahaan: DataTypes.DECIMAL(15, 2),
        total_3: DataTypes.DECIMAL(15, 2),
        total_4: DataTypes.DECIMAL(15, 2),
        total_5: DataTypes.DECIMAL(15, 2),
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