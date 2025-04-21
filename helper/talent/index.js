
const models = require('../../models/index.js')
const moment = require('moment')
const { v4: uuidv4 } = require('uuid');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const { nanoid } = require('nanoid');
const configEnv = process.env
const path = require('path')
const fs = require('fs');

class talentHelper {

    static talentGet(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const whereClause = {
                    mitra_id: data?.decoded?.mitraId
                }

                const whereEducaton = {}

                const whereJobSeeker = {}

                if (data?.queries?.key_search) {
                    whereClause.name = { [Op.like]: `%${data?.queries?.key_search}%` }
                }

                if (data?.queries?.education_id) {

                    const getMasterEducation = await models['master_education'].findOne({
                        where: {
                            id: data?.queries?.education_id,
                            status: "Active"
                        }
                    })

                    if (getMasterEducation) {
                        whereEducaton.degree = { [Op.like]: `%${getMasterEducation?.education_name}%` }
                    }
                }

                if (data?.queries?.job_specialist_id) {
                    const getMasterJobSpecialist = await models['master_job_specialists'].findOne({
                        where: {
                            id: data?.queries?.job_specialist_id,
                            status: "Active"
                        }
                    })

                    if (getMasterJobSpecialist) {
                        whereJobSeeker.work_position = { [Op.like]: `%${getMasterJobSpecialist?.job_specialist_name}%` }
                    }
                }

                const getList = await models['users'].findAll({
                    where: whereClause,
                    include: [
                        {
                            model: models['job_seeker'], as: 'data_job_seeker',
                            where: whereJobSeeker,
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'work_position', 'salary_exspectation', 'bootcamp']
                        },
                        {
                            model: models['experience_job_seeker'], as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: models['education_job_seeker'], as: 'data_education',
                            where: whereEducaton,

                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk'],
                            order: [['start_working', 'asc']],
                            // limit: 1
                        },
                        {
                            model: models['certificate_job_seeker'], as: 'data_certificate',
                            attributes: ['certificate_name', 'organizer', 'scores', 'certificate_year']
                        },
                        {
                            model: models['document_job_seeker'], as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                    attributes: ['id', 'name', 'email', 'photo', 'is_status', 'created_at']

                })

                if (!getList) return resolve({ error: null, result: { message: "error get list" } })



                let arrData = []

                for (let a = 0; a < getList.length; a++) {

                    const objData = {
                        job_seeker_id: getList[a]?.dataValues?.id,
                        photo: getList[a]?.dataValues?.photo,
                        name: getList[a]?.dataValues?.name,
                        salary_expectation: Number(getList[a]?.data_job_seeker[0]?.salary_exspectation) || 0,
                        education: null,
                        experience: 0,
                        is_active: getList?.[a]?.dataValues?.is_status === 'active' ? true : false,
                        score: 0,
                        created_at: moment(getList[a]?.dataValues?.created_at).format('DD MMM YYYY || HH:mm'),
                    }

                    //hitung selesi tahun experience
                    const experienceData = getList[a]?.dataValues?.data_experience


                    if (experienceData?.length > 0) {

                        // Sort descending berdasarkan start_working
                        experienceData.sort((a, b) => new Date(a?.start_working) - new Date(b?.start_working));

                        for (let loopExperience = 0; loopExperience < experienceData.length; loopExperience++) {

                            const yearStart = moment(experienceData?.[loopExperience]?.start_working).format('YYYY')

                            const yearEnd = experienceData[experienceData?.length - 1]?.end_working ? moment(experienceData[experienceData.length - 1].end_working).format('YYYY') : moment(new Date()).format('YYYY')

                            objData.experience = yearEnd - yearStart + ' Tahun'
                        }
                    }

                    // filter pendidikan terakhir
                    const EducationData = getList[a]?.dataValues?.data_education
                    if (EducationData?.length > 0) {

                        for (let loopEducation = 0; loopEducation < EducationData.length; loopEducation++) {

                            objData.education = EducationData[EducationData?.length - 1]?.degree
                        }
                    }

                    arrData.push(objData)
                    // console.log(objData)

                }

                return resolve({ error: null, result: { message: 'success', data: arrData } })
            } catch (error) {

                reject(error)
            }
        })
    }

    static talentUpdateStatus(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkData = await models['users'].findOne({
                    where: {
                        id: data?.params?.talent_id,
                        mitra_id: data?.decoded?.mitraId
                    }
                })

                if (!checkData) return resolve({ error: true, result: { message: 'id tidak valid' } })

                // cek apakah sudah terdaftar di employee
                const checkEmployeee = await models['employee'].count({
                    where: {
                        job_seeker_id: checkData?.id,
                    }
                })

                if (checkEmployeee > 1) return resolve({ error: true, result: { message: 'talent sudah terdaftar menjadi employee' } })


                await checkData.update({
                    is_status: checkData?.is_status === 'active' ? 'unactive' : 'active',
                    updated_at: new Date()
                })

                return resolve({ error: null, result: { message: 'success' } })

            } catch (error) {
                reject(error)
            }
        })
    }

    static talentUpdateData(data){
        return new Promise(async(resolve, reject)=>{
            try {

               const chechData = await models['users'].findOne({
                    where: {
                        id: data.params?.talent_id,
                        mitra_id:data?.decoded?.mitraId
                        
                    }
                })
                if (!chechData) {
                    return resolve({ result: 'id tidak valid', error: true })
                }

                const payloadSend = {
                    name: data.body.fullname,
                }

                const updateUser = await chechData.update(payloadSend)
                if (!updateUser) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }
                const payload = {
                    gender: data.body.gender,
                    place_birth: data.body.place_birth,
                    date_birth: moment(data.body.date_birth).format('YYYY-MM-DD h:mm:ss'),
                    linkedin: data.body.linkedin,
                    handphone: data.body.handphone,
                    residential_address: data.body.residential_address,
                    address_on_identity_card: data.body.address_on_identity_card,
                    marital_status: data.body.marital_status,
                    identity_number: data.body.identity_number,
                    npwp_number: data.body.npwp_number,
                    bpjskes: data.body.bpjskes,
                    bpjstik: data.body.bpjstik,
                    bank_account_number: data.body.bank_account_number,
                    bank_account_name: data.body.bank_account_name,
                    bank_name: data.body.bank_name,
                    emergency_number: data.body.emergency_number,
                    emergency_name: data.body.emergency_name,
                    emergency_status: data.body.emergency_status,
                    scope: data.body.scope,
                    work_position: data.body.work_position,
                    salary_exspectation: data.body.salary_exspectation,
                    bootcamp: data.body.bootcamp,
                }

                // update to table job_seeker
                const updateJobSeeker = await models['job_seeker'].update(payload, {
                    where: { user_id:data.params?.talent_id }
                })
                if (!updateJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // // add experience
                if (data?.body?.department && data?.body?.department.length > 0) {
                    // hapus data lama 
                    const deleteExperienceOld = await models['experience_job_seeker'].destroy({
                        where: { job_seeker_id: data.params?.talent_id }
                    })

                    for (let i = 0; i < data?.body?.department?.length; i++) {

                        const saveExperience = await models['experience_job_seeker'].create({
                            id: nanoid(),
                            job_seeker_id: data.params?.talent_id,
                            department: data?.body?.department[i],
                            company_name: data?.body?.company_name[i],
                            employment_contract: data?.body?.employment_contract[i],
                            start_working: moment(data?.body?.start_working[i]).format('YYYY-MM-DD h:mm:ss'),
                            end_working: data?.body?.end_working[i] ? moment(data?.body?.end_working[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            location: data?.body?.location[i]
                        })
                    }
                }

                // // add education
                if (data?.body?.institute_name && data?.body?.institute_name.length > 0) {
                    // hapus data lama 
                    const deleteEducationOld = await models['education_job_seeker'].destroy({
                        where: { job_seeker_id: data.params?.talent_id }
                    })
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {
                        console.log(data?.body?.institute_name[i]);
                        const saveEdication = await models['education_job_seeker'].create({
                            id: nanoid(),
                            job_seeker_id: data.params?.talent_id,
                            institute_name: data?.body?.institute_name?.[i],
                            degree: data?.body?.degree[i],
                            education_program: data?.body?.education_program[i],
                            start_study: data?.body?.start_study?.[i] ? moment(data?.body?.start_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_study: data?.body?.end_study?.[i] ? moment(data?.body?.end_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            ipk: data?.body?.ipk[i]
                        })
                    }
                }

                // // // add certificate 
                if (data?.body?.certificate_name) {
                    const deleteCertificateOld = await models['certificate_job_seeker'].destroy({
                        where: { job_seeker_id: data.params?.talent_id }
                    })
                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        console.log(data?.body?.certificate_name[i]);
                        const saveEdication = await models['certificate_job_seeker'].create({
                            id: nanoid(),
                            job_seeker_id: data.params?.talent_id,
                            certificate_name: data?.body?.certificate_name[i],
                            organizer: data?.body?.organizer[i],
                            scores: data?.body?.scores[i],
                            certificate_year: data?.body?.certificate_year[i],
                        })
                    }
                }

                   // // add document
                if (data?.files) {
                    console.log('ada fiels');
                    // hapus data lama
                    const getDataDocument = await models['document_job_seeker'].findOne({
                        where: {
                            job_seeker_id:  data.params?.talent_id
                        }
                    })


                    if (data.files.curriculum_vitae) {
                        if (getDataDocument?.curriculum_vitae) {
                            fs.unlink(getDataDocument?.curriculum_vitae?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    if (data.files.photo) {
                        if (getDataDocument?.photo) {
                            fs.unlink(getDataDocument?.photo?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    if (data.files.ktp) {
                        if (getDataDocument?.ktp) {
                            fs.unlink(getDataDocument?.ktp?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    if (data.files.kk) {
                        if (getDataDocument?.kk) {
                            fs.unlink(getDataDocument?.kk?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    if (data.files.npwp) {
                        if (getDataDocument?.npwp) {
                            fs.unlink(getDataDocument?.npwp?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                     await getDataDocument.destroy()
                    const payloadDocument = {
                        id: nanoid(),
                        job_seeker_id:  data.params?.talent_id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }
                    const saveDocument = await models['document_job_seeker'].create(payloadDocument)
                }

                return resolve({error:null, result:{message:"success"}})
            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static talentDetail(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const getUser = await models['users'].findOne({
                    where: {
                        id: data?.params?.talent_id,
                        mitra_id: data?.decoded?.mitraId
                    },
                    include: [
                        {
                            model: models['job_seeker'], as: 'data_job_seeker',
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation']
                        },
                        {
                            model: models['experience_job_seeker'], as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: models['education_job_seeker'], as: 'data_education',
                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk']
                        },
                        {
                            model: models['certificate_job_seeker'], as: 'data_certificate',
                            attributes: ['certificate_name', 'organizer', 'scores', 'certificate_year']
                        },
                        {
                            model: models['document_job_seeker'], as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                    attributes: ['id', 'email', 'name']
                })
                if (!getUser) return resolve({ error: true, result: { message: 'id tidak valid' } })

                resolve({
                    error: null, result: {
                        message: 'success',
                        data: getUser
                    }
                })





            } catch (error) {
                reject(error)
            }
        })
    }

    static getTalentFromJobProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const page = Number(data?.queries?.paginate);
                const perPage = Number(data?.queries?.limit);

                // get master education
                const getMasterJobSpecialist = await models['master_job_specialists'].findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'job_specialist_name'],
                    order: [['job_specialist_name', 'asc']]
                })

                //get master education
                const getMasterEducation = await models['master_education'].findAll({
                    where: {
                        status: 'Active'
                    },
                    attributes: ['id', 'education_name'],
                    order: [['education_name', 'asc']]
                })

                // master experience
                const getMasterExperience = [
                    {
                        id: '02',
                        experience_name: '0 - 2 Tahun'
                    },
                    {
                        id: '24',
                        experience_name: '2 - 4 Tahun'
                    },
                    {
                        id: '46',
                        experience_name: '4 - 6 Tahun'
                    },
                    {
                        id: '6',
                        experience_name: 'Lebih Dari 6 Tahun'
                    }
                ]

                // master experience
                const getCompetenceTest = [
                    {
                        id: '060',
                        experience_name: '0 - 60'
                    },
                    {
                        id: '6675',
                        experience_name: '66 - 75'
                    },
                    {
                        id: '7685',
                        experience_name: '76 - 85'
                    },
                    {
                        id: '86100',
                        experience_name: '86 - 100'
                    }
                ]

                // get pretest modul parent
                const getPretestModulParent = await models['freetest_modul'].findAll({
                    where: {
                        job_specialist_id: { [Op.ne]: null }
                    },
                    include: [
                        {
                            model: models['pretest_modul_detail'], as: 'data_detail_modul'
                        }
                    ]
                })



                const whereClause = {
                    mitra_id: { [Op.ne]: null },
                    role: 'jobseeker',
                    is_status: 'active'
                }



                const whereEducaton = {}

                const whereJobSeeker = {}

                if (data?.queries?.key_search) {
                    whereClause.name = { [Op.like]: `%${data?.queries?.key_search}%` }
                }

                if (data?.queries?.education_id) {

                    const filterEducation = getMasterEducation.find(sorrEducation => sorrEducation?.id == Number(data?.queries?.education_id))

                    if (getMasterEducation) {
                        whereEducaton.degree = { [Op.like]: `%${filterEducation?.education_name}%` }
                    }
                }

                if (data?.queries?.job_specialist_id) {

                    const filterSpecialist = getMasterJobSpecialist.find(sortJobSpecilialist => sortJobSpecilialist?.id == Number(data?.queries?.job_specialist_id))

                    if (getMasterJobSpecialist) {
                        whereJobSeeker.work_position = { [Op.like]: `%${filterSpecialist?.job_specialist_name}%` }
                    }
                }


                // get traking job 
                const getTrackingJob = await models['apply_job'].findAll({
                    where: {
                        selection_path: 'selection'
                    }
                })

                // get score
                const getScore = await models['apply_job_score'].findAll({
                    where: {
                        job_post_id: null
                    }
                })


                const getList = await models['users'].findAll({
                    where: whereClause,
                    include: [
                        {
                            model: models['job_seeker'], as: 'data_job_seeker',
                            where: whereJobSeeker,
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'work_position', 'salary_exspectation', 'bootcamp']
                        },
                        {
                            model: models['experience_job_seeker'], as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: models['education_job_seeker'], as: 'data_education',
                            where: whereEducaton,

                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk'],
                            order: [['start_working', 'asc']],
                            // limit: 1
                        },
                        {
                            model: models['certificate_job_seeker'], as: 'data_certificate',
                            attributes: ['certificate_name', 'organizer', 'scores', 'certificate_year']
                        },
                        {
                            model: models['document_job_seeker'], as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    attributes: ['id', 'name', 'email', 'photo', 'is_status', 'created_at']

                })

                // count all data
                const countAllRows = await models['users'].count({
                    where: {
                        mitra_id: { [Op.ne]: null },
                        role: 'jobseeker',
                        is_status: 'active'
                    }
                })


                const summary = {
                    total_active_talent: countAllRows, //talent mitra active
                    total_registered_talent: 0,
                    total_talent_in_hirring_process: 0,
                    total_talent_hired: 0,
                    total_talent_failed_process: 0
                }

                let arrData = []

                for (let a = 0; a < getList.length; a++) {

                    const objData = {
                        job_seeker_id: getList[a]?.dataValues?.id,
                        photo: getList[a]?.dataValues?.photo,
                        name: getList[a]?.dataValues?.name,
                        salary_expectation: Number(getList[a]?.data_job_seeker[0]?.salary_exspectation) || 0,
                        education: null,
                        experience: 0,
                        is_active: getList?.[a]?.dataValues?.is_status === 'active' ? true : false,
                        created_at: moment(getList[a]?.dataValues?.created_at).format('DD MMM YYYY || HH:mm'),
                        score_average: 0,
                        score: [],
                    }

                    // count sumary tracking
                    const applyJobUser = getTrackingJob.filter(applyJobDatas => applyJobDatas?.job_seeker_id === getList[a]?.dataValues?.id)

                    if (applyJobUser?.length > 0) {
                        applyJobUser.forEach(trackingDatas => {
                            if (trackingDatas?.status_step === "tahap 1" || trackingDatas?.status_step === "tahap 2" || trackingDatas?.status_step === "tahap 3" || trackingDatas?.status_step === "tahap 4" || trackingDatas?.status_step === "tahap 5") {
                                summary.total_talent_in_hirring_process += 1
                            } else if (trackingDatas?.status_step === "done")
                                summary.total_talent_hired += 1
                        });
                    }

                    //hitung selesi tahun experience
                    const experienceData = getList[a]?.dataValues?.data_experience


                    if (experienceData?.length > 0) {

                        // Sort descending berdasarkan start_working
                        experienceData.sort((a, b) => new Date(a?.start_working) - new Date(b?.start_working));

                        for (let loopExperience = 0; loopExperience < experienceData.length; loopExperience++) {

                            const yearStart = moment(experienceData?.[loopExperience]?.start_working).format('YYYY')

                            const yearEnd = experienceData[experienceData?.length - 1]?.end_working ? moment(experienceData[experienceData.length - 1].end_working).format('YYYY') : moment(new Date()).format('YYYY')

                            objData.experience = yearEnd - yearStart + ' Tahun'
                        }
                    }

                    // filter pendidikan terakhir
                    const EducationData = getList[a]?.dataValues?.data_education
                    if (EducationData?.length > 0) {

                        for (let loopEducation = 0; loopEducation < EducationData.length; loopEducation++) {

                            objData.education = EducationData[EducationData?.length - 1]?.degree
                        }
                    }


                    const jobSpecialistUsers = getMasterJobSpecialist.find(jobSpecialisDatas => jobSpecialisDatas?.job_specialist_name === getList[a]?.data_job_seeker[0]?.work_position)

                    // ger pretest modul
                    const pretestModulParentUser = getPretestModulParent.filter(pretestParent => pretestParent?.job_specialist_id == jobSpecialistUsers?.id)


                    let sumScore = 0
                    if (pretestModulParentUser?.length > 0) {
                        pretestModulParentUser.forEach(pretestDatas => {
                            for (const detailPretesModul of pretestDatas?.data_detail_modul) {


                                const filterScore = getScore.filter(valScore => valScore?.pretest_modul_detail_id === detailPretesModul?.id &&
                                    valScore?.job_seeker_id == getList[a]?.dataValues?.id,
                                )

                                sumScore += filterScore.reduce((accumulator, value) => accumulator + Number(value?.score), 0);

                                if (filterScore?.length > 0) {
                                    filterScore.forEach(scoringDatas => {
                                        objData.score.push({
                                            id: detailPretesModul?.id,
                                            type: detailPretesModul?.type,
                                            title_test: detailPretesModul?.title_test,
                                            score: scoringDatas?.score || 0,
                                            duration: scoringDatas?.duration,
                                        })


                                    });
                                }
                            }

                        });
                    }
                    objData.score_average += Math.floor(sumScore / pretestModulParentUser?.length)
                    arrData.push(objData)


                }

                // data by filter 

                let EducationFilter
                let startExperienceFilter = 0
                let endExperienceFilter = 0
                let startExamFilter = 0
                let endExamFilter = 0
                if (data?.queries?.education_id) {
                    EducationFilter = getMasterEducation.find(educationFinds => educationFinds?.id == Number(data?.queries?.education_id))
                    if (!EducationFilter) throw new ResponseError(400, 'edutation un regitered');
                }

                if (data?.queries?.experience_id) {
                    switch (data?.queries?.experience_id) {
                        case '02':
                            startExperienceFilter = 0
                            endExperienceFilter = 2
                            break;
                        case '24':
                            startExperienceFilter = 2
                            endExperienceFilter = 4
                            break;
                        case '46':
                            startExperienceFilter = 4
                            endExperienceFilter = 6
                            break;
                        case '6':
                            startExperienceFilter = 6
                            endExperienceFilter = 100
                            break;
                        default:
                            break;
                    }
                }

                if (data?.queries?.competence_test_id) {
                    switch (data?.queries?.competence_test_id) {
                        case '060':
                            startExamFilter = 0
                            endExamFilter = 60
                            break;
                        case '6675':
                            startExamFilter = 66
                            endExamFilter = 75
                            break;
                        case '7685':
                            startExamFilter = 76
                            endExamFilter = 80
                            break;
                        case '86100':
                            startExamFilter = 86
                            endExamFilter = 100
                            break;
                        default:
                            break;
                    }
                }


                const fixData = arrData.filter(valDatas => {


                    const isEducationMatch = data?.queries?.education_id
                        ? valDatas?.education === EducationFilter?.education_name
                        : true;


                    const isExperienceMatch = data?.queries?.experience_id ? Number(valDatas.experience.split(' Tahun')[0]) >= startExperienceFilter && Number(valDatas.experience.split(' Tahun')[0]) <= endExperienceFilter : true


                    const isCompetenceMatch = data?.queries?.competence_test_id ? Number(valDatas.score_average) >= startExamFilter && Number(valDatas.score_average) <= endExamFilter : true
                    return isEducationMatch && isExperienceMatch & isCompetenceMatch

                    // return isEducationMatch;
                })




                const count = countAllRows / perPage
                let paginate = []
                for (let i = 0; i < count; i++) {
                    const element = i + 1;
                    paginate.push(element)

                }

                return resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            paginate: paginate,
                            is_page: page,
                            master_data: {
                                job_specialist: getMasterJobSpecialist,
                                education: getMasterEducation,
                                experience: getMasterExperience,
                                competence: getCompetenceTest
                            },
                            summary: summary,
                            talent_list: fixData
                        }
                    }
                })




            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static getTalentDetailFromJobProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const getUser = await models['users'].findOne({
                    where: {
                        id: data?.params?.user_id,
                        mitra_id: { [Op.ne]: null }
                    },
                    include: [
                        {
                            model: models['job_seeker'], as: 'data_job_seeker',
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation']
                        },
                        {
                            model: models['experience_job_seeker'], as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: models['education_job_seeker'], as: 'data_education',
                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk']
                        },
                        {
                            model: models['certificate_job_seeker'], as: 'data_certificate',
                            attributes: ['certificate_name', 'organizer', 'scores', 'certificate_year']
                        },
                        {
                            model: models['document_job_seeker'], as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                    attributes: ['id', 'email', 'name']
                })
                if (!getUser) return resolve({ error: true, result: { message: 'id tidak valid' } })

                // get master education
                const getMasterJobSpecialist = await models['master_job_specialists'].findOne({
                    where: {
                        job_specialist_name: { [Op.like]: getUser?.data_job_seeker[0]?.work_position },
                        status: "Active"
                    },
                    attributes: ['id', 'job_specialist_name'],
                    order: [['job_specialist_name', 'asc']]
                })


                // get pretest modul parent
                const getPretestModulParent = await models['freetest_modul'].findAll({
                    where: {
                        job_specialist_id: getMasterJobSpecialist?.id
                    },
                    include: [
                        {
                            model: models['pretest_modul_detail'], as: 'data_detail_modul'
                        }
                    ]
                })

                // get score
                const getScore = await models['apply_job_score'].findAll({
                    where: {
                        job_post_id: null
                    }
                })


                let scores = []
                let sumScore = 0
                if (getPretestModulParent?.length > 0) {
                    getPretestModulParent.forEach(pretestDatas => {
                        for (const detailPretesModul of pretestDatas?.data_detail_modul) {


                            const filterScore = getScore.filter(valScore => valScore?.pretest_modul_detail_id === detailPretesModul?.id &&
                                valScore?.job_seeker_id == getUser.id,
                            )

                            sumScore += filterScore.reduce((accumulator, value) => accumulator + Number(value?.score), 0);

                            if (filterScore?.length > 0) {
                                filterScore.forEach(scoringDatas => {
                                    scores.push({
                                        id: detailPretesModul?.id,
                                        type: detailPretesModul?.type,
                                        title_test: detailPretesModul?.title_test,
                                        score: scoringDatas?.score || 0,
                                        duration: scoringDatas?.duration,
                                    })


                                });
                            }
                        }

                    });
                }


                resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            ...getUser.toJSON(),
                            score: scores,
                        }
                    }
                })


            } catch (error) {
                reject(error)
            }
        })
    }

    static inviteTalentFromJobProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                if (!data?.body?.job_post_id) return resolve({ error: true, result: { message: 'job_post_id is required' } })

                const checkDataJobPost = await models['job_post'].findOne({
                    where: {
                        id: data?.body?.job_post_id,
                        job_provider_id: data?.decoded?.providerId,
                        status_approve: "Approved",
                        status_active: "Active",
                    }
                })

                if (!checkDataJobPost) return resolve({ error: true, result: { message: 'id tidak valid' } })

                const checkRegistrasion = async (userId) => {

                    const checkUser = await models['users'].findOne({
                        where: {
                            id: userId
                        }
                    })

                    const checked = await models['apply_job'].count({
                        where: {
                            job_post_id: data?.body?.job_post_id,
                            job_seeker_id: userId
                        }
                    })


                    if (checked > 0) {
                        return resolve({ error: true, result: { message: `${checkUser?.name} sudah terdapat di job post ini` } })
                    }
                    return { error: false };
                }

                const checkedDuplicateEmployeeActive = async (userId) => {

                    const checkUser = await models['users'].findOne({
                        where: {
                            id: userId
                        }
                    })

                    const checkedDuplicateEmployeeActive = await models['employee'].findOne({
                        where: {
                            job_seeker_id: userId,
                            is_active: 'active'
                        }
                    })

                    console.log(checkedDuplicateEmployeeActive, 'checked')
                    if (checkedDuplicateEmployeeActive) { return resolve({ error: true, result: { message: `${checkUser?.name} sudah terdaftar sebagai karyawan di salah satu job provider` } }) }
                    return { error: false };
                }

                const candidateData = data?.body?.talent_mitra_id


                if (!candidateData || candidateData.length === 0) return resolve({ error: true, result: { message: 'talent_mitra_id is required' } });

                let payloadSend = []
                for (const candidate of candidateData) {

                    await checkRegistrasion(candidate);
                    await checkedDuplicateEmployeeActive(candidate);



                    payloadSend.push({
                        id: uuidv4(),
                        job_post_id: data?.body?.job_post_id,
                        job_seeker_id: candidate,
                        status_step: 'apply',
                        selection_path: 'selection',
                        finaly_selection: 0
                    });
                }

                await models['apply_job'].bulkCreate(payloadSend, {
                    validate: true,
                    individualHooks: true
                });

                return resolve({ error: null, result: { message: 'success' } })


            } catch (error) {

                reject(error)
            }
        })
    }
}

module.exports = talentHelper