const router = require("express").Router();
const { sequelize, remuneration_detail, employee_deduction_payment, employee, users, document_job_seeker, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, apply_job_score, pretest_modul_detail, master_category } = require("../../models/index")
const axios = require('axios').default;
const dayjs = require('dayjs');
const moment = require('moment');
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')
// router.get('/', isJobProvider, (req, res) => {
const cron = require('node-cron')
router.get('/', async (req, res) => {

    cron.schedule('* * * * * *', () => {
        console.log('running a task every minute', moment(new Date()).format('mm-ss'));
    });
    function tess(data) {
        return data
    }

    // const tess = (data) => {
    //     return data
    // }
    // console.log(tess('jimy'));

    const dataAll = tess({ nama1: "jimys", nama2: "ss" })

    res.json({
        message: 'success',
        data: dataAll
    })
}),
    // router.get('/calender', async (req, res) => {

    //     const year = 2024
    //     const month = 1

    //     const firstDayOfMonth = dayjs(`${year}-${month}-01`); // Tanggal pertama dalam bulan yang diberikan
    //     const daysInMonth = firstDayOfMonth.daysInMonth(); // Mendapatkan jumlah hari dalam bulan tersebut

    //     let date = []
    //     for (let day = 1; day <= daysInMonth; day++) {
    //         const currentDate = dayjs(`${year}-${month}-${day}`);
    //         const dateFormatted = currentDate.format('YYYY-MM-DD'); // Format tanggal 'YYYY-MM-DD'
    //         const dayOfWeek = currentDate.format('dddd'); // Mendapatkan nama hari
    //         const dates = `${dateFormatted} - ${dayOfWeek}`
    //         date.push(dates)
    //     }

    //     // console.log(calender.data.response);
    //     res.json({
    //         message: 'success',
    //         data: date
    //     })


    // })

    module.exports = router;