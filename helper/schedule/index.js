const { sequelize, job_provider, job_post, apply_job, apply_job_schedule, apply_job_schedule_detail } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
require('dotenv').config()
const dayjs = require('dayjs');
const sendEmailHelper = require('../../helper/sendemail')
const configEnv = process.env
const Sequelize = require('sequelize');
const Op = Sequelize.Op;

class scheduleHelper {
    static getSchedule(data) {
        return new Promise(async (resolve, reject) => {
            try {
                let arrJobPost = []
                let arrSchedule = []
                let dates = []

                // get list apply_job
                // if (data?.job_post_id) {
                const getListJob = await apply_job.findAll({
                    where: {
                        job_seeker_id: data.job_seeker_id,
                        status_step: "tahap 3",
                        // job_post_id: data?.job_post_id
                    },
                    include: [
                        {
                            model: job_post, as: 'data_job_post',
                            include: [
                                {
                                    model: job_provider, as: 'data_job_provider',
                                    attributes: ['id', 'name']
                                },
                            ],
                            attributes: ['id', 'job_title']
                        },
                    ],
                    attributes: ['job_post_id']
                })

                if (getListJob && getListJob.length > 0) {
                    for (let i = 0; i < getListJob?.length; i++) {
                        // const element = getListJob[i].dataValues.data_job_post
                        // console.log(element);
                        let objData = {
                            ...getListJob[i].dataValues?.data_job_post.dataValues
                        }
                        arrJobPost.push(objData)
                    }
                }

                if (data?.job_post_id) {
                    // get schedule
                    const getSchedule = await apply_job_schedule.findAll({
                        where: {
                            job_post_id: data?.job_post_id,
                            status: 'Active'
                        },
                        attributes: ['id', 'link']
                    })

                    for (let a = 0; a < getSchedule.length; a++) {
                        const getScheduleDetail = await apply_job_schedule_detail.findAll({
                            where: {
                                apply_job_schedule_id: getSchedule[a]?.dataValues.id
                            },
                            attributes: ['id', 'date', 'time', 'is_used', 'apply_job_schedule_id']
                        })

                        if (getScheduleDetail) {
                            getScheduleDetail.forEach(valScheduleDetail => {
                                const objDetailSchedule = {
                                    ...valScheduleDetail.dataValues,
                                    schedule_id: getSchedule[a]?.dataValues.id
                                }

                                arrSchedule.push(objDetailSchedule)

                            });
                        }
                    }
                }


                // }

                const firstDayOfMonth = dayjs(`${data.year}-${data.month}-01`); // Tanggal pertama dalam bulan yang diberikan
                const daysInMonth = firstDayOfMonth.daysInMonth(); // Mendapatkan jumlah hari dalam bulan tersebut

                // master_data.list_date = date
                for (let day = 1; day <= daysInMonth; day++) {
                    const currentDate = dayjs(`${data.year}-${data.month}-${day}`);
                    const dateFormatted = currentDate.format('YYYY-MM-DD'); // Format tanggal 'YYYY-MM-DD'
                    const dayOfWeek = currentDate.format('dddd'); // Mendapatkan nama hari

                    const objDate = {
                        day: dayOfWeek,
                        date: dateFormatted,
                    }

                    if (arrSchedule.length > 0) {
                        for (let b = 0; b < arrSchedule?.length; b++) {
                            if (moment(arrSchedule[b].date).format('YYYY-MM-DD') === dateFormatted) {
                                objDate.is_active = 'active'
                                objDate.schedule_id = arrSchedule[b]?.schedule_id

                                break
                            } else {
                                objDate.is_active = 'unactive'
                                objDate.schedule_id = null
                            }
                        }
                    } else {
                        objDate.is_active = 'unactive'
                        objDate.schedule_id = null
                    }
                    dates.push(objDate)
                }
                if (!dates) {
                    return resolve({ error: true, result: { message: "tanggal error" } })
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            job_post_list: arrJobPost,
                            dates: dates
                        }
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getScheduleTime(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getLink = await apply_job_schedule.findByPk(data.apply_job_schedule, {
                    attributes: ['link']
                })

                if (!getLink) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }
                let dataAll = {
                    link: getLink.link,
                    time: []
                }

                // const filterDate = `${moment(data?.date).format('YYYY-MM-DD')} 12:00:00`
                const filterDate = `${moment(data?.date).format('YYYY-MM-DD')}`

                const getTime = await apply_job_schedule_detail.findAll({
                    where: {
                        apply_job_schedule_id: data.apply_job_schedule,
                        date: {
                            [Op.between]: [
                                new Date(`${moment(data?.date).format('YYYY-MM-DD')} 00:00:00`), // Tanggal awal (00:00:00)
                                new Date(`${moment(data?.date).format('YYYY-MM-DD')} 23:59:59`)  // Tanggal akhir (23:59:59)
                            ]
                        }
                        // date: filterDate

                    },
                    order: [['time', 'asc']],
                    attributes: ['id', 'time', 'is_used']
                })

                if (!getTime) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                for (let i = 0; i < getTime.length; i++) {
                    // const element = array[i];
                    const objTime = {
                        id: getTime[i].id,
                        time: getTime[i].time,
                        is_used: getTime[i].is_used,
                    }
                    dataAll.time.push(objTime)
                }
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static pickSchedule(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkSchedule = await apply_job_schedule_detail.findOne({
                    where: {
                        id: data.body.schedule_id,
                        job_seeker_id: null,
                        is_used: 'false'
                    }
                })


                let msgResponse
                if (checkSchedule) {
                    const checkScheduleBySeerId = await apply_job_schedule_detail.findOne({
                        where: {
                            apply_job_schedule_id: checkSchedule?.apply_job_schedule_id,
                            job_seeker_id: data.job_seeker_id,
                            is_used: 'true'
                        }
                    })
                    if (checkScheduleBySeerId) {
                        await checkScheduleBySeerId.update({
                            job_seeker_id: null,
                            is_used: 'false'
                        })
                    }
                    //     // kodisi jika schedule available
                    const keepSchedule = await checkSchedule.update({
                        job_seeker_id: data.job_seeker_id,
                        is_used: 'true'
                    })

                    if (!keepSchedule) {
                        msgResponse = false
                    }
                    msgResponse = true
                } else {
                    console.log(' tidak ada');
                    //     // kodisi jika schedule unavailable
                    msgResponse = false
                }

                if (msgResponse) {
                    return resolve({ error: null, result: { message: 'success' } })
                } else {
                    return resolve({ error: true, result: { message: 'schedule tidak tersedia' } })
                }
            } catch (error) {
                reject(error)
            }
        })
    }
}

module.exports = scheduleHelper