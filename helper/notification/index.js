const { sequelize, blast_notifications, job_post, apply_job, users, job_seeker, job_provider, experience_job_seeker, education_job_seeker, certificate_job_seeker, document_job_seeker, pretest_modul_used, pretest_modul_detail_used, pretest_modul_detail, apply_job_score, freetest_question, freetest_multiple_choice_answer, apply_job_answer, apply_job_schedule, apply_job_schedule_detail, master_category, grade_default, grade_selection, room_message, detail_message, link_result_inteview, grade_selection_score, quantitative_score, employee, freetest_modul } = require("../../models/index")
const { nanoid } = require('nanoid');
const sha256 = require('sha256');
const moment = require('moment')
const dayjs = require('dayjs');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const XLSX = require('xlsx');
const path = require('path')
const fs = require('fs');
const sendEmailHelper = require('../../helper/sendemail')
class notificationHelper {

    static blashNotification(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const employee_id = data?.body.employee_id

                let arrPayloadSend = []
                for (let a = 0; a < employee_id.length; a++) {

                    const payloadSend = {
                        sender_id: data?.job_provider_id,
                        recipent_id: employee_id[a],
                        type_user: "jobseeker",
                        title: data?.body.title,
                        content: data?.body.content,
                    }
                    arrPayloadSend.push(payloadSend)
                }
                // save
                await blast_notifications.bulkCreate(arrPayloadSend)

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static employeeListNotification(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getListEmplyee = await employee.findAll({
                    where: {
                        job_provider_id: data?.job_provider_id,
                        is_active: "active"
                    },
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['id', 'name'],

                        }
                    ],
                    attributes: ['id'],
                })

                if (!getListEmplyee) {
                    return resolve({ error: true, result: { message: 'get empoyee error' } })
                }
                let dataAll = []
                getListEmplyee.forEach(val => {
                    const objData = {
                        employee_id: val?.id,
                        employee_name: val?.employee_data?.name
                    }
                    dataAll.push(objData)
                });

                resolve({ error: null, result: { message: "success", data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static listNotification(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const monthNumber = parseInt(data.params.month, 10);
                const yearNumber = parseInt(data.params.year, 10);
                const whereCluse = {
                    recipent_id: data?.job_provider_id,
                    // [Op.or]: [
                    //     { recipent_id: data?.job_provider_id },
                    //     { sender_id: data?.job_provider_id }
                    // ],
                    [Op.and]: [
                        Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('created_at')), yearNumber),
                        Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('created_at')), monthNumber)
                    ]

                }

                const notification = await blast_notifications.findAll({
                    where: whereCluse,
                    order: [['id', 'desc']]
                })

                if (!notification) return resolve({ error: true, result: { message: 'get list error' } })
                let dataAll = []
                notification.forEach(val => {
                    const objData = {
                        id: val.id,
                        title: val?.title,
                        content: val?.content,
                        created_at: `${moment(val?.createdAt).format('DD MMM YYYY')}|${moment(val?.created_at).format('h:MM')}`,
                        is_read: val?.is_read == "false" ? false : true
                    }
                    dataAll.push(objData)
                });

                resolve({ error: null, result: { message: "success", data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static listNotificationSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getEmployee = await employee.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id,
                        is_active: 'active'
                    },
                    attributes: ['id']
                })

                let dataAll = []
                if (getEmployee) {
                    const monthNumber = parseInt(data.params.month, 10);
                    const yearNumber = parseInt(data.params.year, 10);

                    const whereCluse = {
                        recipent_id: getEmployee?.id || data?.job_seeker_id,
                        type_user: "jobseeker",
                        [Op.and]: [
                            Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('created_at')), yearNumber),
                            Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('created_at')), monthNumber)
                        ]
                    }
                    const notification = await blast_notifications.findAll({
                        where: whereCluse,
                        order: [['id', 'desc']]
                    })

                    if (!notification) return resolve({ error: true, result: { message: 'get list error' } })

                    notification.forEach(val => {
                        const objData = {
                            id: val.id,
                            title: val?.title,
                            content: val?.content,
                            created_at: `${moment(val?.createdAt).format('DD MMM YYYY')}|${moment(val?.created_at).format('h:MM')}`,
                            is_read: val?.is_read == "false" ? false : true
                        }
                        dataAll.push(objData)
                    });
                }


                resolve({ error: null, result: { message: "success", data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static readNotificationSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await blast_notifications.findByPk(data?.notification_id)

                if (!checkData) return resolve({ error: true, result: { message: 'id tidak valid' } })
                await checkData.update({ is_read: "true" })
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static notifActivity(data) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log(data, 'di helper');
                if (!data?.payload) return resolve({ errors: true, result: { message: 'payload null' } })

                await blast_notifications.create(data?.payload)
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }



}

module.exports = notificationHelper

