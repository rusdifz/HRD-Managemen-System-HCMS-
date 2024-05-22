const router = require("express").Router();
const { sequelize, remuneration_detail, employee_deduction_payment, employee, users, document_job_seeker, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, apply_job_score, pretest_modul_detail, master_category, job_post, room_message } = require("../../models/index")
const moment = require('moment');
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')
const cron = require('node-cron')
cron.schedule('0 1 * * *', () => {
    cronJob()

}, {
    scheduled: true,
    timezone: "Asia/Jakarta"
});

async function cronJob() {

    // get job post active
    const getJob = await job_post.findAll({
        where: {
            status_approve: "Approved",
            status_active: "Active"
        }
    })

    if (getJob && getJob.length > 0) {
        for (let a = 0; a < getJob.length; a++) {
            if (moment(new Date()).format('YYYY-MM-DD') >= moment(getJob[a].end_date).format('YYYY-MM-DD')) {
                await job_post.update({
                    status_active: "Unactive"
                }, {
                    where: {
                        id: getJob[a].id
                    }
                })
            }

        }
    }


    // get message
    const getRoomMessage = await room_message.findAll({
        where: {
            status: "nonactive"
        }
    })

    if (getRoomMessage && getRoomMessage.length > 0) {
        for (let b = 0; b < getRoomMessage.length; b++) {
            if (moment(new Date()).format('YYYY-MM-DD') >= moment(getRoomMessage[b]?.schedule).format('YYYY-MM-DD')) {
                await room_message.update({
                    status: "active"
                }, {
                    where: {
                        id: getRoomMessage[b].id
                    }
                })
            }

        }
    }
}





module.exports = router;