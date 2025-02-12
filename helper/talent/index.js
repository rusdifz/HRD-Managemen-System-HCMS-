
const models = require('../../models/index.js')
const moment = require('moment')
const Sequelize = require('sequelize');
const Op = Sequelize.Op;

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
                console.log(error)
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

}

module.exports = talentHelper