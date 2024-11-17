const router = require("express").Router();
const models = require("../../models/index")
const moment = require('moment');
require('dotenv').config()
const configEnv = process.env
const { nanoid } = require('nanoid');
const sendEmailHelper = require('../../helper/sendemail')
const cron = require('node-cron')


// set pertanggal 1 dan 01:00
// cron.schedule('0 1 1 * *', () => {
//     // cronJobBlastPaySlip()

// }, {
//     scheduled: true,
//     timezone: "Asia/Jakarta"
// });

// async function cronJobBlastPaySlip(req, res) {


//     let arrData = [];
//     let page = 1;
//     let perPage = 100;


//     const fetchData = async (page) => {
//         const whereClause = {
//             tahun: moment().year().toString(),
//             bulan: moment(new Date()).format('MMMM')
//         }



//         return await models['m_d_merge_all_ta'].findAll({
//             where: whereClause,
//             include: [
//                 {
//                     model: models['job_provider'], as: 'data_product_digital'
//                 },
//                 {
//                     model: models['employee'], as: 'data_employee',
//                     include: [
//                         {
//                             model: models['users'], as: 'employee_data',
//                             include: [
//                                 {
//                                     model: models['job_seeker'], as: 'data_job_seeker',
//                                 }
//                             ]

//                         },
//                         {
//                             model: models['master_job_levels'], as: 'job_level',
//                             attributes: ['id', 'job_level_name']
//                         },
//                         {
//                             model: models['master_job_specialists'], as: 'job_specialist',
//                             attributes: ['id', 'job_specialist_name']
//                         },
//                     ]
//                 }
//             ],
//             limit: perPage,
//             offset: (page - 1) * perPage,
//         })
//     }

//     // Mengambil data untuk halaman pertama
//     let getData = await fetchData(page);
//     arrData = [...arrData, ...getData];

//     // Selama jumlah data yang diambil sama dengan perPage, lanjutkan ke halaman selanjutnya
//     while (getData.length === perPage) {
//         page++; // Increment halaman
//         getData = await fetchData(page);
//         getData = getData.data?.data;

//         if (getData.length > 0) {
//             arrData = [...arrData, ...getData];
//         }
//     }



//     if (arrData && arrData.length > 0) {
//         for (let a = 0; a < arrData.length; a++) {


//             // send email
//             const { error, message } = sendEmailHelper.emailPayslipSend({
//                 email: arrData[a].data_employee?.employee_data?.email,
//                 urlFile: configEnv?.base_url_file_payslip + 'payslip/admin/' + arrData[a]?.id
//             })
//             if (error) {
//                 return res.status(400).json({
//                     message: message
//                 })
//             }

//         }
//     }

// }





module.exports = router;