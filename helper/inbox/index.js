const { sequelize, room_message, job_provider, detail_message, users, document_tracking, employee } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const Sequelize = require('sequelize');
const masterJobPostHelper = require('../master_data/job_post')
const currencyConvertHelper = require('../convert_currency')
const notificationHelper = require('../../helper/notification')
const configEnv = process.env
const axios = require('axios').default;
const Op = Sequelize.Op;

class inboxHelper {


    static getParent(data) {
        return new Promise(async (resolve, reject) => {
            try {
                //  get room message
                const getParentMessage = await room_message.findAll({
                    where: {
                        recipent_id: data?.job_seeker_id,
                        status: 'active'
                    },
                    order: [['createdAt', 'desc']]
                })
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                let dataAll = []
                for (let a = 0; a < getParentMessage.length; a++) {
                    // get provider
                    const getProvider = await job_provider.findByPk(getParentMessage[a]?.job_provider_id, {
                        attributes: ['name']
                    })

                    // get provider
                    const getuser = await users.findOne({
                        where: {
                            job_provider_id: getParentMessage[a]?.job_provider_id
                        },
                        attributes: ['name', 'photo']
                    })

                    const getDetail = await detail_message.findOne({
                        where: {
                            room_message_id: getParentMessage[a]?.id
                        },
                        order: [['createdAt', 'desc']]
                    })


                    const objData = {
                        id: getParentMessage[a]?.id,
                        title: getParentMessage[a]?.title,
                        sender_name: `${getuser?.name} - ${getProvider?.name}`,
                        photo: getuser?.photo || null,
                        priority: getParentMessage[a]?.is_priority,
                        created_at: moment(getParentMessage[a].dataValues?.createdAt).format('YYYY-MM-DD'),
                        is_read: getDetail?.is_read

                    }

                    dataAll.push(objData)
                }

                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getParentMessageProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {
                //  get room message
                const getParentMessage = await room_message.findAll({
                    where: {
                        [Op.or]: [
                            { recipent_id: data?.member_id },
                            { sender_id: data?.member_id }
                        ],
                        status: 'active'
                    },
                    order: [['createdAt', 'desc']]
                })
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                let dataAll = []
                for (let a = 0; a < getParentMessage.length; a++) {
                    // get provider
                    const getProvider = await job_provider.findByPk(getParentMessage[a]?.job_provider_id, {
                        attributes: ['name',]
                    })

                    // get provider
                    const getuser = await users.findOne({
                        where: {
                            job_provider_id: getParentMessage[a]?.job_provider_id
                        },
                        attributes: ['name', 'photo']
                    })

                    const getDetail = await detail_message.findOne({
                        where: {
                            room_message_id: getParentMessage[a]?.id
                        },
                        order: [['createdAt', 'desc']]
                    })

                    let getseeker
                    if (getParentMessage[a]?.sender_id != data?.member_id) {
                        getseeker = await users.findOne({
                            where: {
                                id: getParentMessage[a]?.sender_id
                            },
                            attributes: ['name']
                        })
                    }
                    const senderName = getParentMessage[a]?.sender_id == data?.member_id ? `${getuser?.name} - ${getProvider?.name}` : getseeker.name
                    const objData = {
                        id: getParentMessage[a]?.id,
                        title: getParentMessage[a]?.title,
                        sender_name: senderName,
                        photo: getuser?.photo || null,
                        priority: getParentMessage[a]?.is_priority,
                        created_at: moment(getParentMessage[a].dataValues?.createdAt).format('YYYY-MM-DD'),
                        is_read: getDetail?.is_read

                    }

                    dataAll.push(objData)
                }

                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getDetailMessage(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // update status is_read
                const updateStatusRead = await detail_message.update({
                    is_read: 'true'
                }, {
                    where: {
                        room_message_id: data?.room_message_id,
                        is_read: 'false'
                    }
                })

                if (!updateStatusRead) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const getDetail = await detail_message.findAll({
                    where: {
                        room_message_id: data?.room_message_id
                    },
                    order: [['createdAt', 'asc']]
                })

                if (!getDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                //  get room message
                const getParentMessage = await room_message.findByPk(data?.room_message_id)
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const getProvider = await job_provider.findByPk(getParentMessage?.job_provider_id, {
                    attributes: ['name']
                })

                // get provider
                const getuser = await users.findOne({
                    where: {
                        job_provider_id: getParentMessage?.job_provider_id
                    },
                    attributes: ['name']
                })


                let dataAll = []
                for (let a = 0; a < getDetail.length; a++) {

                    const senderName = getDetail[a].dataValues?.sender_id == data?.job_seeker_id ? "saya" : `${getuser?.name} - ${getProvider?.name}`
                    const user_type = getDetail[a].dataValues?.sender_id == data?.job_seeker_id ? "job_seeker" : "other"
                    const objData = {
                        sender_name: senderName,
                        photo: getuser?.photo || null,
                        user_type: user_type,
                        room_message_id: getDetail[a].dataValues?.room_message_id,
                        detail_message_id: getDetail[a].dataValues?.id,
                        opening_text: getDetail[a].dataValues?.opening_text,
                        main_text: getDetail[a].dataValues?.main_text,
                        closing_text: getDetail[a].dataValues?.closing_text,
                        file: getDetail[a].dataValues?.file,
                        is_read: getDetail[a].dataValues?.is_read,
                        created_at: moment(getDetail[a].dataValues?.createdAt).format('YYYY-MM-DD'),
                        agreement: false
                    }

                    // check apakah room message priority
                    if (getParentMessage.is_priority == "true") {

                        const checkTrakingFile = await document_tracking.findOne(
                            {
                                where: {
                                    file: getDetail[a].dataValues?.file, status: "sent"
                                },
                                attributes: ['status']
                            })

                        if (checkTrakingFile) {
                            objData.agreement = true
                        }
                    }
                    dataAll.push(objData)
                }
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getDetailMessageProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // update status is_read
                const updateStatusRead = await detail_message.update({
                    is_read: 'true'
                }, {
                    where: {
                        room_message_id: data?.room_message_id,
                        is_read: 'false'
                    }
                })

                if (!updateStatusRead) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const getDetail = await detail_message.findAll({
                    where: {
                        room_message_id: data?.room_message_id
                    },
                    order: [['createdAt', 'asc']]
                })

                if (!getDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                //  get room message
                const getParentMessage = await room_message.findByPk(data?.room_message_id)
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const getProvider = await job_provider.findByPk(getParentMessage?.job_provider_id, {
                    attributes: ['name']
                })

                // get provider
                const getuser = await users.findOne({
                    where: {
                        job_provider_id: getParentMessage?.job_provider_id
                    },
                    attributes: ['name']
                })




                let dataAll = []
                for (let a = 0; a < getDetail.length; a++) {
                    let getseeker
                    if (getDetail[a].dataValues?.sender_id != data?.member_id) {
                        getseeker = await users.findOne({
                            where: {
                                id: getDetail[a].dataValues?.sender_id
                            },
                            attributes: ['name']
                        })
                    }
                    const senderName = getDetail[a].dataValues?.sender_id == data?.member_id ? `${getuser?.name} - ${getProvider?.name}` : getseeker?.name
                    const user_type = getDetail[a].dataValues?.sender_id == data?.member_id ? `job_provider` : "other"

                    const objData = {
                        detail_message_id: getDetail[a].dataValues?.id,
                        sender_name: senderName,
                        photo: getuser?.photo || null,
                        user_type: user_type,
                        room_message_id: getDetail[a].dataValues?.room_message_id,
                        opening_text: getDetail[a].dataValues?.opening_text,
                        main_text: getDetail[a].dataValues?.main_text,
                        closing_text: getDetail[a].dataValues?.closing_text,
                        file: getDetail[a].dataValues?.file,
                        is_read: getDetail[a].dataValues?.is_read,
                        created_at: moment(getDetail[a].dataValues?.createdAt).format('YYYY-MM-DD'),
                    }
                    dataAll.push(objData)
                }
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static replyMessage(data) {
        return new Promise(async (resolve, reject) => {
            try {

                //  check room message
                const getParentMessage = await room_message.findByPk(data?.room_message_id)
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // save to table tracking document if is priority true
                if (getParentMessage?.is_priority === "true" && data?.files?.file_message) {

                    // get file from admin
                    const getlastfiles = await detail_message.findOne({
                        where: {
                            room_message_id: data?.room_message_id,
                            file: {
                                [Sequelize.Op.ne]: null
                            },
                            sender_id: {
                                [Sequelize.Op.ne]: data?.job_seeker_id
                            }
                        },
                        order: [['id', 'desc']]
                    })
                    if (getlastfiles) {

                        //file matching  in document tracking
                        const checkFiles = await document_tracking.findOne({
                            where: {
                                file: getlastfiles.file,
                                status: "sent"
                            },
                            attributes: ['batch_remuneration_id', 'job_provider_id', 'employee_id']
                        })


                        if (checkFiles) {
                            const payloadTracking = {
                                batch_remuneration_id: checkFiles?.batch_remuneration_id,
                                job_provider_id: checkFiles?.job_provider_id,
                                employee_id: checkFiles?.employee_id,
                                file: `${configEnv?.base_url}${data?.files?.file_message[0]?.path}`,
                                status: 'employee signed',
                            }

                            const saveTracking = await document_tracking.create(payloadTracking)
                            if (!saveTracking) {
                                return resolve({ error: true, result: { message: "update tracking document gagal" } })
                            }
                        }

                    }
                }

                const payoadReply = {
                    sender_id: data?.job_seeker_id,
                    room_message_id: data?.room_message_id,
                    main_text: data?.body?.main_text,
                    file: data?.files.file_message ? `${configEnv?.base_url}${data?.files?.file_message[0]?.path}` : null,
                    is_read: "false"
                }


                // save detail_message
                const saveRepplyMessage = await detail_message.create(payoadReply)

                await getParentMessage.update({ updatedAt: new Date() })

                if (!saveRepplyMessage) {
                    return resolve({ error: true, result: { message: 'reply error' } })
                }

                // get provider
                const getuser = await users.findOne({
                    where: {
                        id: data?.job_seeker_id
                    },
                    attributes: ['name']
                })

                // get emoloyee
                const getEmployee = await employee.findOne({ where: { job_seeker_id: data?.job_seeker_id }, attributes: ['id'] })


                const payloadSendNotif = {
                    recipent_id: getParentMessage?.sender_id,
                    sender_id: null,
                    type_user: getParentMessage?.sender_id == 1 ? "admin" : "jobprovider",
                    title: `Pesan Baru`,
                    content: `${getuser?.name} mengirim pesan, silahkan periksa "My Inbox" untuk melihat pesan ini`,
                    date: null,
                    is_read: "false"
                }

                // create notifi activity 
                await notificationHelper.notifActivity({ payload: payloadSendNotif })
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static createMessageProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const payloadSendRoomMessage = {
                    type_user: "job seeker",
                    job_provider_id: data?.job_provider_id,
                    sender_id: data?.member_id,
                    recipent_id: data?.body?.recipent_id,
                    title: data?.body?.title ? data?.body?.title : null,
                    schedule: data?.body?.schedule ? data?.body?.schedule : null,
                    status: data?.body?.schedule ? "nonactive" : "active",
                    is_priority: 'false'
                }

                // save to table room message
                const saveRoomMessage = await room_message.create(payloadSendRoomMessage)
                if (!saveRoomMessage) {
                    return resolve({ error: true, result: { message: 'create room message error' } })
                }


                const payloadSendMessageDetail = {
                    room_message_id: saveRoomMessage.id,
                    sender_id: data?.member_id,
                    opening_text: "",
                    main_text: data?.body?.main_text,
                    closing_text: "",
                    file: data?.files.file_message ? `${configEnv?.base_url}${data?.files?.file_message[0]?.path}` : null,
                    is_read: "false"
                }

                // save to table  message detail
                const saveMessageDetail = await detail_message.create(payloadSendMessageDetail)
                if (!saveMessageDetail) {
                    return resolve({ error: true, result: { message: 'create message detail error' } })
                }

                // get provider
                const getProvider = await job_provider.findByPk(data?.job_provider_id, {
                    attributes: ['name']
                })

                // get emoloyee
                const getEmployee = await employee.findOne({ where: { job_seeker_id: data?.body?.recipent_id }, attributes: ['id'] })

                // get provider
                const getuser = await users.findOne({
                    where: {
                        id: data?.member_id
                    },
                    attributes: ['name']
                })

                const payloadSendNotif = {
                    recipent_id: getEmployee?.id,
                    sender_id: null,
                    type_user: "jobseeker",
                    title: `Pesan Baru`,
                    content: `${getuser?.name} - ${getProvider?.name} mengirim pesan, silahkan periksa "My Inbox" untuk melihat pesan ini`,
                    date: null,
                    is_read: "false"
                }

                // create notifi activity 
                await notificationHelper.notifActivity({ payload: payloadSendNotif })
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static replyMessageProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                //  check room message
                const getParentMessage = await room_message.findByPk(data?.room_message_id)
                if (!getParentMessage) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const payoadReply = {
                    sender_id: data?.member_id,
                    room_message_id: data?.room_message_id,
                    main_text: data?.body?.main_text,
                    file: data?.files.file_message ? `${configEnv?.base_url}${data?.files?.file_message[0]?.path}` : null,
                    is_read: "false"
                }

                // save detail_message
                const saveRepplyMessage = await detail_message.create(payoadReply)

                if (!saveRepplyMessage) {
                    return resolve({ error: true, result: { message: 'reply error' } })
                }


                // get provider
                const getuser = await users.findOne({
                    where: {
                        id: data?.member_id
                    },
                    attributes: ['name']
                })

                // get emoloyee
                const getEmployee = await employee.findOne({ where: { job_seeker_id: getParentMessage?.recipent_id }, attributes: ['id'] })

                // get provider
                const getProvider = await job_provider.findByPk(data?.job_provider_id, {
                    attributes: ['name']
                })

                const payloadSendNotif = {
                    recipent_id: getEmployee?.id,
                    sender_id: null,
                    type_user: "jobseeker",
                    title: `Pesan Baru`,
                    content: `${getuser?.name} - ${getProvider?.name}, silahkan periksa "My Inbox" untuk melihat pesan ini`,
                    date: null,
                    is_read: "false"
                }

                // create notifi activity 
                await notificationHelper.notifActivity({ payload: payloadSendNotif })
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static listEmployee(data) {
        try {
            return new Promise(async (resolve, reject) => {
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
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }
                let dataAll = []
                getListEmplyee.forEach(val => {
                    const objData = {
                        id: val.employee_data.id,
                        name: val.employee_data.name,
                    }
                    dataAll.push(objData)
                });

                resolve({ error: null, result: { message: 'success', data: dataAll } })

            })

        } catch (error) {
            reject(error)
        }
    }

    static downloadFileInbox(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await detail_message.findByPk(data?.detail_message_id)
                if (!checkData) return resolve({ error: true, result: { message: 'id tidak valid' } })
                if (!checkData?.file) return resolve({ error: true, result: { message: 'file tidak ditemukan' } })
                const downloadFiles = await axios({
                    method: 'GET',
                    url: checkData?.file,
                    responseType: 'stream'
                })

                resolve({ error: null, result: { buffer: downloadFiles, content_type: downloadFiles?.headers['content-type'] } })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = inboxHelper