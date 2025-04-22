const { sequelize, users, job_post, job_post_education, job_post_benefit, master_job_locations, master_job_specialists, master_job_levels, master_experiences, master_education, master_benefits, apply_job, job_provider, pretest_modul_used, pretest_modul_detail_used, job_post_reject } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const masterJobPostHelper = require('../master_data/job_post')
const currencyConvertHelper = require('../convert_currency')
const notificationHelper = require('../../helper/notification')
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
class jobPostHelper {

    static getAllJob(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const monthNumber = parseInt(data?.params?.month, 10);
                const yearNumber = parseInt(data?.params?.year, 10);
                const whereClause = {
                    status_approve: "Approved",
                    status_active: "Active",
                    [Op.and]: [
                        Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('job_post.createdAt')), yearNumber),
                        Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('job_post.createdAt')), monthNumber)
                    ]
                }
                if (data?.params?.keys) {
                    whereClause.job_title = { [Op.like]: `%${data?.params?.keys}%` }
                }

                const getAll = await job_post.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: master_job_levels, as: 'data_job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'data_job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                        {
                            model: master_job_locations, as: 'data_job_location',
                            attributes: ['id', 'job_location_name']
                        },
                        {
                            model: master_experiences, as: 'data_experience',
                            attributes: ['id', 'experience_name']
                        },
                        {
                            model: job_post_education, as: 'data_education',
                            include: [
                                {
                                    model: master_education, as: 'detail_education',
                                    attributes: ['id', 'education_name']
                                }
                            ],
                            attributes: ['id']
                        },
                        {
                            model: job_post_benefit, as: 'data_benefit',
                            include: [
                                {
                                    model: master_benefits, as: 'detail_benefit',
                                    attributes: ['id', 'benefit_name']
                                }
                            ],
                            attributes: ['id']
                        },{
                            model:job_provider,as:'data_job_provider',
                            attributes:['id','name']

                        }
                    ],
                    order: [['createdAt', 'desc']],
                    attributes: ['id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'drafting']
                })

                if (!getAll) {
                    return resolve({ error: true, result: 'data tidak ditemukan' })
                }

                resolve({ error: null, result: { message: 'success', data: getAll } })

            } catch (error) {
                reject(error)
            }
        })
    }
    static getAllJobFromWebProfile(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const page = data.params?.paginate;
                const perPage = 10;
                // const monthNumber = parseInt(data?.params?.month, 10);
                // const yearNumber = parseInt(data?.params?.year, 10);
                const whereClause = {
                    status_approve: "Approved",
                    status_active: "Active",
                    // [Op.and]: [
                    //     Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('job_post.createdAt')), yearNumber),
                    //     Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('job_post.createdAt')), monthNumber)
                    // ]
                }
                if (data?.params?.keys) {
                    whereClause.job_title = { [Op.like]: `%${data?.params?.keys}%` }
                }
                if (data?.params?.workplace_type) {
                    whereClause.workplace_type = data?.params?.workplace_type
                }
                if (data?.params?.job_type) {
                    whereClause.job_type = data?.params?.job_type
                }
                if (data?.params?.experience_id) {
                    whereClause.experience_id = data?.params?.experience_id
                }

                if (data?.params?.salary) {
                    whereClause.start_from_salary = { [Op.like]: `${data?.params?.salary}` }
                }


                const getAll = await job_post.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: job_provider, as: 'data_job_provider',
                            attributes: ['id', 'name']
                        },
                        {
                            model: master_job_levels, as: 'data_job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'data_job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                        {
                            model: master_job_locations, as: 'data_job_location',
                            attributes: ['id', 'job_location_name']
                        },
                        {
                            model: master_experiences, as: 'data_experience',
                            attributes: ['id', 'experience_name']
                        },
                        {
                            model: job_post_education, as: 'data_education',
                            include: [
                                {
                                    model: master_education, as: 'detail_education',
                                    attributes: ['id', 'education_name']
                                }
                            ],
                            attributes: ['id']
                        },
                        {
                            model: job_post_benefit, as: 'data_benefit',
                            include: [
                                {
                                    model: master_benefits, as: 'detail_benefit',
                                    attributes: ['id', 'benefit_name']
                                }
                            ],
                            attributes: ['id']
                        },
                    ],
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    attributes: ['id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'drafting'],
                    order: [['start_post', data?.params?.sort]],
                })

                if (!getAll) {
                    return resolve({ error: true, result: 'data tidak ditemukan' })
                }


                let arrData = []
                getAll.forEach(async (value) => {

                    // get first users job provider 
                    const getUsers = await users.findOne({
                        where: {
                            job_provider_id: value?.data_job_provider?.id,
                            role: 'jobprovider',
                        }
                    })

                    arrData.push({
                        id: value?.id,
                        photo: getUsers?.photo || null,
                        title: value?.data_job_specialist?.job_specialist_name + ' - ' + value?.data_job_level?.job_level_name,
                        company: value?.data_job_provider?.name,
                        salary: Number(value?.start_from_salary) + ' - ' + Number(value?.end_from_salary),
                        direct: `https://hcms.productscala.online/job/share/${value?.id}`
                    })

                });

                // get master expirience
                const getExperience = await master_experiences.findAll({
                    where: {
                        status: 'Active'
                    },
                    attributes: ['id', 'experience_name'],
                    order: [['id', 'asc']]
                })

                const countAllRows = await job_post.count({
                    where: whereClause
                })

                // resolve({ error: null, result: { message: 'success', data: arrData } })
                const count = countAllRows / perPage
                let paginate = []
                for (let i = 0; i < count; i++) {
                    const element = i + 1;
                    paginate.push(element)

                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            paginate: paginate,
                            is_page: page,
                            master_list: {
                                experience_data: getExperience?.length > 0 ? getExperience : null
                            },
                            job_list: arrData
                        }
                    }
                })

            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static getSaveJob(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const { result, error } = await masterJobPostHelper.getMasterData()
                if (error) {
                    resolve({ error: true, result: result })
                }

                const getData = await job_post.findOne({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    },
                    include: [
                        {
                            model: job_provider, as: 'data_job_provider',
                            attributes: ['id', 'name']
                        },
                        {
                            model: master_job_levels, as: 'data_job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'data_job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                        {
                            model: master_job_locations, as: 'data_job_location',
                            attributes: ['id', 'job_location_name']
                        },
                        {
                            model: master_experiences, as: 'data_experience',
                            attributes: ['id', 'experience_name']
                        },
                        {
                            model: job_post_education, as: 'data_education',
                            include: [
                                {
                                    model: master_education, as: 'detail_education',
                                    attributes: ['id', 'education_name']
                                }
                            ],
                            attributes: ['id']
                        },
                        {
                            model: job_post_benefit, as: 'data_benefit',
                            include: [
                                {
                                    model: master_benefits, as: 'detail_benefit',
                                    attributes: ['id', 'benefit_name']
                                }
                            ],
                            attributes: ['id']
                        },
                    ],
                    attributes: ['id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'drafting', 'createdAt']
                })
                if (!getData) {
                    resolve({ error: true, result: 'id tidak valid' })
                }
                resolve({
                    error: null,
                    result: {
                        message: 'success',
                        data: getData,
                        master_data: result
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static saveJobPost(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // console.log(data.body.description.length, '===');
                // if (data?.body?.description?.length > 255) {
                //     return resolve({ error: true, result: 'description, max 255 character' })
                // }
                // let statusDrafting = "true"
                // // Memeriksa apakah ada yang kosong
                // function areObjectsEqual(obj1) {
                //     const keys1 = Object.keys(obj1);
                //     for (const key of keys1) {
                //         if (obj1[key] == null || obj1[key] == undefined) {
                //             return false;
                //         }
                //     }
                //     return true;
                // }
                // const finalyMerge = areObjectsEqual(data.body)
                // if (finalyMerge) {
                //     statusDrafting = "false"
                // }

                const payload = {
                    id: nanoid(),
                    job_provider_id: data.job_provider_id,
                    job_title: data.body.job_title,
                    job_type: data.body.job_type,
                    start_date: data?.body?.start_date ? moment(data?.body?.start_date).format('YYYY-MM-DD h:mm:ss') : null,
                    end_date: data?.body?.end_date ? moment(data?.body?.end_date).format('YYYY-MM-DD h:mm:ss') : null,
                    job_level_id: data.body.job_level_id,
                    number_of_candidates: data.body.number_of_candidates,
                    experience_id: data.body.experience_id,
                    job_specialist_id: data.body.job_specialist_id,
                    job_location_id: data.body.job_location_id,
                    workplace_type: data.body.workplace_type,
                    start_from_salary: data.body.start_from_salary,
                    end_from_salary: data.body.end_from_salary,
                    description: data.body.description,
                    status_approve: 'Onprogress',
                    drafting: "true",
                    status_active: "Unactive"
                }

                const savePost = await job_post.create(payload)
                if (!savePost) {
                    return resolve({ error: true, result: 'simpan jobpost gagal' })
                }

                // save to job post education
                if (data?.body?.education_id) {
                    for (let i = 0; i < data?.body?.education_id?.length; i++) {
                        const educationId = data?.body?.education_id[i];
                        const saveEducation = await job_post_education.create({
                            id: nanoid(),
                            job_post_id: payload.id,
                            education_id: educationId
                        })
                    }
                }

                // save to job post benefit
                if (data?.body?.benefit_id) {
                    for (let i = 0; i < data?.body?.benefit_id?.length; i++) {
                        const benefitId = data?.body?.benefit_id[i];
                        const saveBenefit = await job_post_benefit.create({
                            id: nanoid(),
                            job_post_id: payload.id,
                            benefit_id: benefitId
                        })
                    }
                }
                resolve({
                    error: null,
                    result: {
                        message: 'success',
                        job_post_id: payload.id
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static updateJopPost(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // if (data?.body?.description?.length > 255) {
                //     return resolve({ error: true, result: 'description, max 255 character' })
                // }
                let statusDrafting = "true"
                // Memeriksa apakah ada yang kosong
                function areObjectsEqual(obj1) {
                    const keys1 = Object.keys(obj1);
                    for (const key of keys1) {
                        if (obj1[key] == null || obj1[key] == undefined) {
                            return false;
                        }
                    }
                    return true;
                }
                const finalyMerge = areObjectsEqual(data.body)
                if (finalyMerge) {
                    // jika semua data terisi maka false
                    statusDrafting = "false"
                }

                // check data 
                const checkData = await job_post.findOne({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    }
                })
                if (!checkData) {
                    return resolve({ error: true, result: 'id invalid' })
                }

                const payload = {
                    job_title: data.body.job_title,
                    job_type: data.body.job_type,
                    start_date: data?.body?.start_date ? moment(data?.body?.start_date).format('YYYY-MM-DD h:mm:ss') : null,
                    end_date: data?.body?.end_date ? moment(data?.body?.end_date).format('YYYY-MM-DD h:mm:ss') : null,
                    job_level_id: data.body.job_level_id,
                    number_of_candidates: data.body.number_of_candidates,
                    experience_id: data.body.experience_id,
                    job_specialist_id: data.body.job_specialist_id,
                    job_location_id: data.body.job_location_id,
                    workplace_type: data.body.workplace_type,
                    start_from_salary: data.body.start_from_salary,
                    end_from_salary: data.body.end_from_salary,
                    description: data.body.description,
                    status_approve: data.status_approve,
                    drafting: statusDrafting,
                    status_active: 'Unactive'
                }


                const updateJob = await checkData.update(payload)
                if (!updateJob) {
                    return resolve({ error: true, result: 'update job gagal' })
                }

                // save to job post education
                if (data.body.education_id) {
                    // hapus data lama 
                    const deleteOldEducation = await job_post_education.destroy({
                        where: {
                            job_post_id: data.job_post_id,
                        }
                    })
                    for (let i = 0; i < data?.body?.education_id?.length; i++) {
                        const educationId = data?.body?.education_id[i];
                        const saveEducation = await job_post_education.create({
                            id: nanoid(),
                            job_post_id: data.job_post_id,
                            education_id: educationId
                        })
                    }
                }

                // save to job post benefit
                if (data.body.benefit_id) {
                    const deleteOldBenefit = await job_post_benefit.destroy({
                        where: {
                            job_post_id: data.job_post_id,
                        }
                    })
                    for (let i = 0; i < data?.body?.benefit_id?.length; i++) {
                        const benefitId = data?.body?.benefit_id[i];
                        const saveBenefit = await job_post_benefit.create({
                            id: nanoid(),
                            job_post_id: data.job_post_id,
                            benefit_id: benefitId
                        })
                    }
                }
                resolve({
                    error: null,
                    result: {
                        message: 'success',
                        job_post_id: checkData.id
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static postingJob(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // check data 
                const checkData = await job_post.findOne({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    },
                })
                if (!checkData) {
                    return resolve({ error: true, result: 'id invalid' })
                }
                let statusDrafting = "true"

                // Memeriksa apakah ada yang kosong
                function areObjectsEqual(obj1) {
                    const keys1 = Object.keys(obj1);
                    for (const key of keys1) {
                        if (obj1[key] == null || obj1[key] == undefined) {
                            return false;
                        }
                    }
                    return true;
                }
                const finalyMerge = areObjectsEqual(data.body)
                if (finalyMerge) {
                    // jika semua data terisi maka false
                    statusDrafting = "false"
                }
                // check apakah status masih draft
                if (statusDrafting === "true") {
                    return resolve({ error: true, result: 'harap lengkapi data' })
                }
                const payload = {
                    start_post: data?.body?.start_post ? moment(data?.body?.start_post).format('YYYY-MM-DD h:mm:ss') : null,
                    closed_post: data?.body?.closed_post ? moment(data?.body?.closed_post).format('YYYY-MM-DD h:mm:ss') : null,
                    drafting: statusDrafting,
                    status_approve: 'Pending',
                }
                const updateDate = await checkData.update(payload)
                if (!updateDate) {
                    return resolve({ error: true, result: 'Posting gagal' })
                }

                // Memeriksa apakah ada data yang masih kosong
                function areObjectsValue(obj1) {
                    const keys1 = Object.keys(obj1);
                    for (const key of keys1) {
                        if (obj1[key] == null || obj1[key] == undefined) {
                            return false;
                        }
                    }
                    return true;
                }
                const checkvaluedb = areObjectsValue(checkData.dataValues)

                // kondisi jika di table masih ada yang kosong
                if (!checkvaluedb) {
                    return resolve({ error: true, result: 'Posting gagal harap cek kembali data anda' })
                }
                resolve({
                    error: null,
                    result: {
                        message: 'success',
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteJobPost(data) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log(data);
                // check data 
                const checkData = await job_post.findOne({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    },
                })
                if (!checkData) {
                    return resolve({ error: true, result: 'id invalid' })
                }
                const deleteData = await checkData.destroy()
                if (!deleteData) {
                    return resolve({ error: true, result: 'hapus data gagal' })
                }

                // hapus job post education
                const deleteJobPostEducation = await job_post_education.destroy({
                    where: {
                        job_post_id: data.job_post_id
                    }
                })
                if (!deleteJobPostEducation) {
                    return resolve({ error: true, result: 'hapus job post education  gagal' })
                }

                // hapus job post benefit
                const deleteJobPostBenefit = await job_post_benefit.destroy({
                    where: {
                        job_post_id: data.job_post_id
                    }
                })

                if (!deleteJobPostBenefit) {
                    return resolve({ error: true, result: 'hapus job post benefit  gagal' })
                }

                // hapus job post modul used
                const checkJobPostModulUsed = await pretest_modul_used.findAll({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    }
                })

                if (checkJobPostModulUsed && checkJobPostModulUsed.length > 0) {
                    const deleteJobPostModulUsed = await pretest_modul_used.destroy({
                        where: {
                            id: data.job_post_id,
                            job_provider_id: data.job_provider_id
                        }
                    })
                    if (!deleteJobPostModulUsed) {
                        return resolve({ error: true, result: 'hapus job post modul used  gagal' })
                    }
                }

                // hapus job post modul detail used
                const checkJobPostModulDetailUsed = await pretest_modul_detail_used.findAll({
                    where: {
                        id: data.job_post_id,
                        job_provider_id: data.job_provider_id
                    }
                })

                if (checkJobPostModulDetailUsed && checkJobPostModulDetailUsed.length > 0) {
                    const deleteJobPostModulDetailUsed = await pretest_modul_detail_used.destroy({
                        where: {
                            id: data.job_post_id,
                            job_provider_id: data.job_provider_id
                        }
                    })
                    if (!deleteJobPostModulDetailUsed) {
                        return resolve({ error: true, result: 'hapus job post modul used  gagal' })
                    }
                }


                // pretest_modul_used, pretest_modul_detail_used 
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static jobApply(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkIdJobPost = await job_post.findByPk(data.job_post_id)


                if (!checkIdJobPost) return resolve({ error: true, result: { message: 'id job post tidak valid' } })

                const checkApply = await apply_job.findOne({
                    where: {
                        job_post_id: data.job_post_id,
                        job_seeker_id: data.job_seeker_id,
                    }
                })

                if (checkApply) {
                    return resolve({ error: true, result: { message: 'job sudah pernah di apply' } })
                }


                const payload = {
                    id: nanoid(),
                    job_post_id: data.job_post_id,
                    job_seeker_id: data.job_seeker_id,
                    status_step: 'apply',
                    selection_path: "selection",
                    finaly_selection: 0
                }


                const saveApply = await apply_job.create(payload)

                if (!saveApply) {
                    return resolve({ error: true, result: { message: 'apply gagal' } })
                }
                const payloadSendNotif = {
                    recipent_id: data.job_seeker_id,
                    sender_id: null,
                    type_user: "jobseeker",
                    title: `Berhasil Melamar ${checkIdJobPost?.job_title}`,
                    content: `Anda sudah berhasil melamar  ${checkIdJobPost?.job_title}`,
                    date: null,
                    is_read: "false"
                }

                // create notifi activity 
                await notificationHelper.notifActivity({ payload: payloadSendNotif })

                const payloadSendNotifProvider = {
                    recipent_id: checkIdJobPost?.job_provider_id,
                    sender_id: null,
                    type_user: "jobprovider",
                    title: `Kandidat Baru`,
                    content: `${data?.user_name} telah melamar sebagai  ${checkIdJobPost?.job_title}`,
                    date: null,
                    is_read: "false"
                }
                await notificationHelper.notifActivity({ payload: payloadSendNotifProvider })
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            job_post_id: data.job_post_id
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static detailById(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getById = await job_post.findOne({
                    where: {
                        id: data?.job_post_id,
                        job_provider_id: data?.job_provider_id
                    },
                    include: [
                        {
                            model: master_job_levels, as: 'data_job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'data_job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                        {
                            model: master_job_locations, as: 'data_job_location',
                            attributes: ['id', 'job_location_name']
                        },
                        {
                            model: master_experiences, as: 'data_experience',
                            attributes: ['id', 'experience_name']
                        },
                        {
                            model: job_post_education, as: 'data_education',
                            include: [
                                {
                                    model: master_education, as: 'detail_education',
                                    attributes: ['id', 'education_name']
                                }
                            ],
                            attributes: ['id']
                        },
                        {
                            model: job_post_benefit, as: 'data_benefit',
                            include: [
                                {
                                    model: master_benefits, as: 'detail_benefit',
                                    attributes: ['id', 'benefit_name']
                                }
                            ],
                            attributes: ['id']
                        },
                    ],
                    attributes: ['id', 'job_provider_id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'status_active', 'drafting']
                })

                if (!getById) {
                    return resolve({ error: true, result: { massage: 'id tidak valid' } })
                }
                // get name job provider 
                const getJobProviderName = await job_provider.findByPk(getById?.job_provider_id, {
                    attributes: ['name']
                })

                if (!getJobProviderName) {
                    return resolve({ error: true, result: { massage: 'get name job provider error' } })
                }
                const objData = {
                    ...getById?.dataValues,
                    job_provider_name: getJobProviderName?.name
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: objData
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static sharejob(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getById = await job_post.findOne({
                    where: {
                        id: data?.job_post_id,
                    },
                    include: [
                        {
                            model: master_job_levels, as: 'data_job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'data_job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                        {
                            model: master_job_locations, as: 'data_job_location',
                            attributes: ['id', 'job_location_name']
                        },
                        {
                            model: master_experiences, as: 'data_experience',
                            attributes: ['id', 'experience_name']
                        },
                        {
                            model: job_post_education, as: 'data_education',
                            include: [
                                {
                                    model: master_education, as: 'detail_education',
                                    attributes: ['id', 'education_name']
                                }
                            ],
                            attributes: ['id']
                        },
                        {
                            model: job_post_benefit, as: 'data_benefit',
                            include: [
                                {
                                    model: master_benefits, as: 'detail_benefit',
                                    attributes: ['id', 'benefit_name']
                                }
                            ],
                            attributes: ['id']
                        },
                    ],
                    attributes: ['id', 'job_provider_id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'status_active', 'drafting']
                })

                if (!getById) {
                    return resolve({ error: true, result: { massage: 'id tidak valid' } })
                }

                // get name job provider 
                const getJobProviderName = await job_provider.findByPk(getById?.job_provider_id, {
                    attributes: ['name']
                })

                if (!getJobProviderName) {
                    return resolve({ error: true, result: { massage: 'get name job provider error' } })
                }
                const objData = {
                    ...getById?.dataValues,
                    job_provider_name: getJobProviderName?.name
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: objData
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getAllJobPost(data) {
        return new Promise(async (resolve, reject) => {
            try {

                let whereClause = {
                    job_provider_id: data?.providerId
                }
                let order = "asc"
                if (data.body.status) {
                    whereClause.status_active = data?.body?.status
                }

                if (data.body.sort) {
                    order = data.body.sort
                }

                const getALl = await job_post.findAll({
                    where: whereClause,
                    attributes: ['id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'status_active', 'drafting'],
                    order: [['createdAt', order]]
                })
                if (!getALl) {
                    return resolve({ error: true, result: { massage: 'data tidak di temukan' } })
                }

                // get provider name
                const getProviderName = await job_provider.findByPk(data?.providerId)
                if (!getProviderName) {
                    return resolve({ error: true, result: { massage: 'get job provider name error' } })
                }

                let dataAll = []
                getALl.forEach(valJobProvider => {
                    const objData = {
                        ...valJobProvider.dataValues,
                        job_provider_name: getProviderName.name
                    }
                    dataAll.push(objData)
                    // console.log(objData);
                });
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: dataAll
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    // static getListHistoryApply(data) {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             console.log(data);
    //         } catch (error) {
    //             reject(error)
    //         }
    //     })
    // }

    static ChekedExpired(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getAll = await job_post.findAll({
                    where: {
                        status_approve: "Approved",
                        status_active: "Active"
                    },
                    order: [['createdAt', 'desc']],
                    attributes: ['id', 'job_title', 'job_type', 'start_date', 'end_date', 'job_level_id', 'number_of_candidates', 'workplace_type', 'start_from_salary', 'end_from_salary', 'description', 'start_post', 'closed_post', 'status_approve', 'drafting']
                })

                if (!getAll) {
                    return resolve({ errors: true, results: 'data tidak ditemukan' })
                }
                // check expired date job post
                for (let i = 0; i < getAll.length; i++) {
                    const dateNow = moment(new Date()).format('YYYY-MM-DD')
                    const closedPost = moment(getAll[i]?.dataValues?.closed_post).format('YYYY-MM-DD')
                    if (dateNow >= closedPost) {
                        const updateUnActive = await job_post.update({
                            status_active: "Unactive"
                        }, {
                            where: {
                                id: getAll[i]?.dataValues?.id
                            }
                        })
                    }

                }
                resolve({ errors: null, results: '' })
            } catch (error) {
                reject(error)
            }
        })
    }

    static listCategoryJob(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const whereClause = {
                    job_provider_id: data.job_provider_id
                }

                if (data.category === "draft") {
                    whereClause.drafting = "true"
                }
                if (data.category === "approve") {
                    whereClause.status_approve = ["Approved", "Pending"]
                }
                if (data.category === "reject") {
                    whereClause.status_approve = "Rejected"
                }

                // get list job
                const getList = await job_post.findAll({
                    where: whereClause,
                    order: [['createdAt', 'desc']]
                })

                if (!getList) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }


                let dataAll = []
                for (let i = 0; i < getList.length; i++) {
                    const datas = getList[i].dataValues;
                    const objData = {
                        job_post_id: datas.id,
                        title_job: datas.job_title,
                        salary: `IDR ${await currencyConvertHelper.converToIdr(datas.start_from_salary)} - ${await currencyConvertHelper.converToIdr(datas.end_from_salary)} `,
                        created_at: moment(datas.createdAt).format('DD MMM YYYY')
                    }

                    const getJobSeeker = await job_provider.findByPk(data.job_provider_id)
                    if (getJobSeeker) {
                        objData.job_provider_name = getJobSeeker.name
                    }
                    if (data.category === "approve") {
                        objData.status = datas?.status_approve === "Approved" ? "APPROVED" : "IN REVIEW"
                    } else {
                        objData.status = null
                    }


                    // jika reject maka tampilkan alasan 
                    if (datas.status_approve === "Rejected") {
                        const getReason = await job_post_reject.findOne({
                            where: {
                                job_post_id: datas.id
                            },
                            attributes: ['reason']
                        })
                        if (getReason) {
                            objData.reason = getReason.reason
                        }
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

    static unactiveJobPost(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkData = await job_post.findOne({
                    where: {
                        id: data?.job_post_id,
                        job_provider_id: data?.job_provider_id
                    }
                })

                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // update status
                const updateStatus = await checkData.update({
                    status_active: 'Unactive'
                })

                if (!updateStatus) {
                    return resolve({ error: true, result: { message: 'non active job gagal' } })
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getJobAvail(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const getAll = await job_post.findAll({
                    where: {
                        job_provider_id: data?.decoded?.providerId,
                        status_approve: "Approved",
                        status_active: "Active",
                    },
                    attributes: ['id', 'job_title', 'start_from_salary', 'end_from_salary']
                })

                console.log({
                    job_provider_id: data?.decoded?.providerId,
                    status_approve: "Approved",
                    status_active: "Active",
                })
                let arrData = []
                getAll.forEach(jobDatas => {
                    arrData.push({
                        id: jobDatas?.id,
                        job_title: jobDatas?.job_title,
                        start_from_salary: Number(jobDatas?.start_from_salary),
                        end_from_salary: Number(jobDatas?.end_from_salary),
                    })

                })

                return resolve({ error: null, result: { message: 'success', data: arrData } })

            } catch (error) {
                reject(error)
            }
        })
    }


}
module.exports = jobPostHelper