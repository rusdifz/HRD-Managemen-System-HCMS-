const Validator = require("fastest-validator");
const validates = new Validator();
const { sequelize, job_seeker, experience_job_seeker, education_job_seeker, certificate_job_seeker, document_job_seeker, job_provider, users, user_access, employee, master_job_levels, master_job_specialists } = require("../../models/index")
const { nanoid } = require('nanoid');
const { v4: uuidv4 } = require('uuid');
const sha256 = require('sha256');
const moment = require('moment')
const path = require('path');
const util = require('util');
const fs = require('fs');
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
require('dotenv').config()
const sendEmailHelper = require('../../helper/sendemail')
const configEnv = process.env
class authHelper {


    static registrationProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // save to job_provider
                if (data.body.job_provide && data.body.job_provide.length > 0) {
                    for (let i = 0; i < data.body.job_provide.length; i++) {
                        const dataProvider = data.body.job_provide[i];
                        const member = data.body.job_provide[i].member;
                        const payloadJobProvider = {
                            id: nanoid(),
                            name: dataProvider.provide_name
                        }
                        const saveProvider = await job_provider.create(payloadJobProvider)
                        if (saveProvider) {
                            member.forEach(async (val) => {
                                let passwordGenerate = "";
                                const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
                                for (let i = 0; i < 8; i++) {
                                    const randomIndex = Math.floor(Math.random() * charset.length);
                                    passwordGenerate += charset.charAt(randomIndex);
                                }

                                const payload = {
                                    name: val.username,
                                    email: val.email,
                                    password: sha256(passwordGenerate),
                                    role: 'jobprovider',
                                    job_provider_id: payloadJobProvider.id

                                }
                                const saveProvier = await users.create(payload)

                                const payloadSendUserAccess = {
                                    id: nanoid(),
                                    user_id: saveProvier.id,
                                    inbox: val?.inbox,
                                    remuneration: val?.remuneration
                                }

                                // save users access
                                const saveUsersAccess = await user_access.create(payloadSendUserAccess)
                                const { error, message } = sendEmailHelper.emailSend({ email: val.email, name: val.username, password: passwordGenerate })
                                if (error) {
                                    return resolve({ error: true, result: message })
                                }
                            });
                        } else {
                            return resolve({ error: true, result: 'registrasi gagal' })
                        }
                    }
                }
                resolve({ error: null, result: '' })
            } catch (error) {
                reject(error)
            }
        })
    }

    static saveRegis(data) {
        return new Promise(async (resolve, reject) => {
            try {


                // curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                // photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,

                // required cv
                if (data?.files?.curriculum_vitae?.length < 1) return resolve({ error: true, result: { message: 'curriculum vitae is required' } })
                // required photo
                if (data?.files?.photo?.length < 1) return resolve({ error: true, result: { message: 'photo is required' } })

                const payloadSend = {
                    name: data.body.fullname,
                    email: data.body.email,
                    password: sha256(data.body.password),
                    role: 'jobseeker',
                    photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null
                }
                // create to users
                const saveUsers = await users.create(payloadSend)
                if (!saveUsers) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // validasi harus ada 1 pendidikan
                if (!data?.body?.institute_name && data?.body?.institute_name?.length < 1) return resolve({ error: true, result: { message: 'harap masukan pendidikan minimal 1 pendidikan terakhir' } })

                const payload = {
                    id: nanoid(),
                    user_id: saveUsers?.id,
                    gender: data.body.gender,
                    place_birth: data.body.place_birth,
                    date_birth: moment(data?.body?.date_birth).format('YYYY-MM-DD h:mm:ss'),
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
                    bootcamp: data?.body?.bootcamp || null,
                }



                // save to table job_seeker
                const saveJobSeeker = await job_seeker.create(payload)
                if (!saveJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }


                // // add experience
                if (data?.body?.department && data?.body?.department?.length > 0) {
                    for (let i = 0; i < data?.body?.department?.length; i++) {
                        const saveExperience = await experience_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: saveUsers?.id,
                            department: data?.body?.department[i],
                            company_name: data?.body?.company_name[i],
                            employment_contract: data?.body?.employment_contract[i],
                            start_working: data?.body?.start_working?.[i] ? moment(data?.body?.start_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_working: data?.body?.end_working?.[i] ? moment(data?.body?.end_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            location: data?.body?.location[i]
                        })

                    }
                }

                // add education
                if (data?.body?.institute_name && data?.body?.institute_name?.length > 0) {
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {
                        const saveEdication = await education_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: saveUsers?.id,
                            institute_name: data?.body?.institute_name[i],
                            degree: data?.body?.degree[i],
                            education_program: data?.body?.education_program[i],
                            start_study: data?.body?.start_study?.[i] ? moment(data?.body?.start_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_study: data?.body?.end_study?.[i] ? moment(data?.body?.end_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            ipk: data?.body?.ipk[i]
                        })

                    }
                }

                // // add certificate 
                if (data?.body?.certificate_name && data?.body?.certificate_name?.length > 0) {
                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        const sertificate = await certificate_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: saveUsers?.id,
                            certificate_name: data?.body?.certificate_name[i],
                            organizer: data?.body?.organizer[i],
                            scores: data?.body?.scores[i] ? data?.body?.scores[i] : null,
                            certificate_year: data?.body?.certificate_year[i],
                        })

                    }
                }

                // add document
                if (data?.files) {
                    const payloadDocument = {
                        id: nanoid(),
                        job_seeker_id: saveUsers?.id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }

                    const saveDocument = await document_job_seeker.create(payloadDocument)
                }
                resolve({
                    result: {
                        message: 'success',
                        id_registration: saveUsers?.id
                    },
                    error: null
                })
                // resolve({ result: 'success', error: null })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static updateRegis(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const chechData = await users.findOne({
                    where: {
                        id: data.id
                    }
                })
                if (!chechData) {
                    return resolve({ result: 'id tidak valid', error: true })
                }

                // validasi harus ada 1 pendidikan
                if (!data?.body?.institute_name && data?.body?.institute_name?.length < 1) return resolve({ error: true, result: { message: 'harap masukan pendidikan minimal 1 pendidikan terakhir' } })
                const payloadSend = {
                    name: data.body.fullname,
                    email: data.body.email,
                    password: sha256(data.body.password),
                }

                const updateUser = await chechData.update(payloadSend)
                if (!updateUser) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }
                const payload = {
                    gender: data.body.gender,
                    place_birth: data.body.place_birth,
                    date_birth: moment(data.body.date_birth).format('YYYY-DD-MM h:mm:ss'),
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
                }

                // update to table job_seeker
                const updateJobSeeker = await job_seeker.update(payload, {
                    where: { user_id: data.id }
                })
                if (!updateJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // // add experience
                if (data?.body?.department) {
                    // hapus data lama 
                    const deleteExperienceOld = await experience_job_seeker.destroy({
                        where: { job_seeker_id: data.id }
                    })

                    for (let i = 0; i < data?.body?.department?.length; i++) {
                        console.log(payload.id, '========');
                        const saveExperience = await experience_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.id,
                            department: data?.body?.department[i],
                            company_name: data?.body?.company_name[i],
                            employment_contract: data?.body?.employment_contract[i],
                            start_working: moment(data?.body?.start_working[i]).format('YYYY-DD-MM h:mm:ss'),
                            end_working: data?.body?.end_working[i] ? moment(data?.body?.end_working[i]).format('YYYY-DD-MM h:mm:ss') : null,
                            location: data?.body?.location[i]
                        })
                    }
                }

                // // add education
                if (data?.body?.institute_name) {
                    // hapus data lama 
                    const deleteEducationOld = await education_job_seeker.destroy({
                        where: { job_seeker_id: data.id }
                    })
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {

                        const saveEdication = await education_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.id,
                            institute_name: data?.body?.department?.[i],
                            degree: data?.body?.degree?.[i],
                            education_program: data?.body?.education_program?.[i],
                            start_study: moment(data?.body?.start_study[i]).format('YYYY-DD-MM h:mm:ss'),
                            end_study: data?.body?.end_study?.[i] ? moment(data?.body?.end_study[i]).format('YYYY-DD-MM h:mm:ss') : null,
                            ipk: data?.body?.ipk[i]
                        })
                    }
                }

                // // // add certificate 
                if (data?.body?.certificate_name) {
                    const deleteCertificateOld = await certificate_job_seeker.destroy({
                        where: { job_seeker_id: data.id }
                    })
                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        const saveEdication = await certificate_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.id,
                            certificate_name: data?.body?.certificate_name?.[i],
                            organizer: data?.body?.organizer?.[i],
                            scores: data?.body?.scores?.[i],
                            certificate_year: data?.body?.certificate_year?.[i],
                        })
                    }
                }

                // // add document
                if (data?.files) {
                    console.log('ada fiels');
                    // hapus data lama
                    const getDataDocument = await document_job_seeker.findOne({
                        where: {
                            job_seeker_id: data.id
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
                    const deleteDokumentOld = await getDataDocument.destroy()
                    const payloadDocument = {
                        id: nanoid(),
                        job_seeker_id: data.id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }
                    const saveDocument = await document_job_seeker.create(payloadDocument)
                }
                resolve({
                    result: {
                        message: 'success',
                        id_registration: data?.id
                    },
                    error: null
                })
                resolve({ result: 'success', error: null })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static registrationById(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getById = await users.findOne({
                    where: {
                        id: data.idRegis
                    },
                    include: [
                        {
                            model: job_seeker, as: 'data_job_seeker',
                            attributes: ['id', 'gender', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation']
                        },
                        {
                            model: experience_job_seeker, as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: education_job_seeker, as: 'data_education',
                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk']
                        },
                        {
                            model: certificate_job_seeker, as: 'data_certificate',
                            attributes: ['certificate_name', 'organizer', 'scores', 'certificate_year']
                        },
                        {
                            model: document_job_seeker, as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                    attributes: ['id', 'email', 'name']
                })
                if (!getById) {
                    return resolve({ error: true, result: 'id tidak valid' })
                }

                resolve({ error: null, result: getById })
            } catch (error) {
                reject(error)
            }
        })
    }

    static login(data) {
        return new Promise(async (resolve, reject) => {
            try {

                let test

                let checkLogin
                const chechEmailProvider = await users.findOne({
                    where: {
                        email: data?.body?.email
                    }
                })
                if (!chechEmailProvider) {
                    return resolve({ result: 'email/password salah', error: true })
                }
                const checkPasswordProvider = (sha256(data.body.password) === chechEmailProvider.password) ? true : false
                if (!checkPasswordProvider) {
                    return resolve({ result: 'email/password salah', error: true })
                }

                const dataUserLogin = {
                    userid: chechEmailProvider.id,
                    fullname: chechEmailProvider.name,
                    email: chechEmailProvider.email,
                    role: chechEmailProvider.role,

                }

                if (chechEmailProvider.job_provider_id) {
                    dataUserLogin.providerId = chechEmailProvider.job_provider_id

                    // get accessuser 
                    const getAccessUser = await user_access.findOne({
                        where: {
                            user_id: chechEmailProvider?.id
                        },
                        attributes: ['inbox', 'remuneration']
                    })
                    dataUserLogin.userAccess = {
                        inbox: getAccessUser?.inbox,
                        remuneration: getAccessUser?.remuneration,
                    }

                } else if (chechEmailProvider?.mitra_id) {
                    dataUserLogin.mitra_id = chechEmailProvider.mitra_id
                }



                checkLogin = checkPasswordProvider


                if (checkPasswordProvider) {
                    const userId = dataUserLogin.userid
                    const emailUser = dataUserLogin.email
                    const fullnameUser = dataUserLogin.fullname
                    const roleUser = dataUserLogin.role
                    const providerId = dataUserLogin.providerId
                    const userAccess = dataUserLogin.user_access
                    const mitraId = dataUserLogin.mitraId

                    const accessTokenUser = await jwt.sign({ userId, emailUser, fullnameUser, roleUser, providerId: providerId, userAccess: userAccess, mitraId: mitraId }, configEnv.SECRET)


                    return resolve({
                        result: {
                            message: 'success',
                            type_token: 'bearer',
                            access_token: accessTokenUser,
                            data_user: dataUserLogin
                        },
                        error: null
                    })
                }
            } catch (error) {
                console.log(error, 'cc');
                reject(error)
            }
        })
    }

    static getProfileProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getUser = await users.findByPk(data?.member_id)
                if (!getUser) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // get provider name
                const getProviderName = await job_provider.findByPk(data?.job_provider_id, {
                    attributes: ['name']
                })

                const objData = {
                    id: getUser?.id,
                    photo: getUser?.photo,
                    name: getUser?.name,
                    email: getUser?.email,
                    provider_name: getProviderName?.name,
                }

                resolve({ error: null, result: { message: 'success', data: objData } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getProfileSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getUser = await users.findByPk(data?.job_seeker_id, {
                    include: [
                        {
                            model: document_job_seeker, as: 'data_document',
                            attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                        }
                    ],
                })
                if (!getUser) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // get seeker name
                const getJobSeeker = await job_seeker.findOne({
                    where: { user_id: data?.job_seeker_id },
                    attributes: ['place_birth', 'date_birth', 'handphone', 'residential_address']
                })

                // get photo 
                const getPhoto = await document_job_seeker.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id,
                    },
                    attributes: ['photo']
                })


                // employee

                const getListEmployee = await employee.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id,
                        is_active: "active"
                    },
                    include: [
                        {
                            model: master_job_levels, as: 'job_level',
                            attributes: ['id', 'job_level_name']
                        },
                        {
                            model: master_job_specialists, as: 'job_specialist',
                            attributes: ['id', 'job_specialist_name']
                        },
                    ]
                })

                const objData = {
                    id: getUser?.id,
                    name: getUser?.name,
                    photo: getUser.photo || getUser?.data_document[0].photo,
                    email: getUser?.email || null,
                    place_birth: getJobSeeker?.place_birth || null,
                    date_birth: getJobSeeker?.date_birth || null,
                    handphone: getJobSeeker?.handphone || null,
                    residential_address: getJobSeeker?.residential_address || null,
                    working: getListEmployee?.job_specialist?.job_specialist_name ? `${getListEmployee.job_specialist.job_specialist_name} ${getListEmployee?.job_level?.job_level_name}` : null
                }

                resolve({ error: null, result: { message: 'success', data: objData } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static updateProfileProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {
                if (!data?.body.name || !data?.body.name) return resolve({ error: true, result: { message: 'name or email in required' } })

                // check data
                const checkData = await users.findByPk(data?.member_id)



                const payloadSend = {
                    name: data.body.name ? data?.body.name : checkData?.name,
                    email: data.body.email ? data?.body.email : checkData?.email,
                    password: data.body.new_password ? sha256(data.body.new_password) : checkData?.password,
                }


                // hapus file lama
                if (data?.files?.file_profile) {
                    if (checkData?.photo) {
                        fs.unlink(checkData?.photo?.split(configEnv.base_url)[1], (err) => {
                            if (err) {
                                console.error('Error saat menghapus file:', err);
                            }
                            console.log('hapus file success dan update success');
                        });
                    }
                    payloadSend.photo = data?.files?.file_profile ? configEnv.base_url + data?.files?.file_profile?.[0].path : null

                }
                // cek match password
                if (data?.body?.new_password && data?.body?.confirm_password) {
                    if (checkData.password != sha256(data.body.old_password)) return resolve({ error: true, result: { message: 'old password not match' } })
                    if (data?.body?.new_password != data?.body?.confirm_password) return resolve({ error: true, result: { message: 'password not match' } })
                    payloadSend.password = sha256(data.body.new_password)
                }
                // update
                await checkData.update(payloadSend)
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static updateProfileSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // console.log(data);
                const checkData = await users.findByPk(data?.job_seeker_id)



                const payloadUser = {
                    name: data?.body?.name,
                    email: data?.body?.email,

                }


                // hapus file lama
                if (data?.files?.file_profile) {
                    // get photo 
                    const getPhoto = await document_job_seeker.findOne({
                        where: {
                            job_seeker_id: data?.job_seeker_id,
                        },
                        attributes: ['id', 'photo']
                    })
                    if (getPhoto) {
                        if (getPhoto?.photo) {
                            fs.unlink(getPhoto?.photo?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    await getPhoto.update({ photo: data?.files?.file_profile ? configEnv.base_url + data?.files?.file_profile[0].path : null })
                    payloadUser.photo = data?.files?.file_profile ? configEnv.base_url + data?.files?.file_profile[0].path : null
                }

                // cek match password
                if (data?.body?.new_password && data?.body?.confirm_password) {
                    if (checkData.password != sha256(data.body.old_password)) return resolve({ error: true, result: { message: 'old password not match' } })
                    if (data?.body?.new_password != data?.body?.confirm_password) return resolve({ error: true, result: { message: 'password not match' } })
                    payloadUser.password = sha256(data.body.new_password)
                }


                // update table user
                await checkData.update(payloadUser)



                // update seeker
                const payloadSendSeeker = {
                    place_birth: data?.body?.place_birth,
                    date_birth: moment(data?.body?.date_birth).format('YYYY-MM-DD'),
                    handphone: data?.body?.handphone,
                    residential_address: data?.body?.residential_address,
                }
                await job_seeker.update(payloadSendSeeker, {
                    where: {
                        user_id: data?.job_seeker_id
                    }
                })

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static registrationManualTalent(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const schema = {
                    fullname: "string",
                    gender: "string",
                    place_birth: "string",
                    date_birth: "string",
                    email: "email",
                    linkedin: "string",
                    handphone: "string",
                    residential_address: "string",
                    address_on_identity_card: "string",
                    marital_status: "string",
                    identity_number: "string",
                    work_position: "string",
                    // salary_exspectation: "string",
                    emergency_number: "string",
                    emergency_name: "string",
                    emergency_status: "string",
                }
                const checkValidate = validates.validate(data.body, schema)
                // required cv
                if (data?.files?.curriculum_vitae?.length < 1) return resolve({ error: true, result: { message: 'curriculum vitae is required' } })
                // required photo
                if (data?.files?.photo?.length < 1) return resolve({ error: true, result: { message: 'photo is required' } })

                let passwordGenerate = "";
                const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
                for (let i = 0; i < 8; i++) {
                    const randomIndex = Math.floor(Math.random() * charset.length);
                    passwordGenerate += charset.charAt(randomIndex);
                }


                const payloadSend = {
                    name: data.body.fullname,
                    email: data.body.email,
                    password: sha256(passwordGenerate),
                    role: 'jobseeker',
                    photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                    mitra_id: data?.decoded?.mitraId
                }

                // create to users
                const saveUsers = await users.create(payloadSend)
                if (!saveUsers) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // validasi harus ada 1 pendidikan
                if (!data?.body?.institute_name && data?.body?.institute_name?.length < 1) return resolve({ error: true, result: { message: 'harap masukan pendidikan minimal 1 pendidikan terakhir' } })

                const payload = {
                    id: uuidv4(),
                    user_id: saveUsers?.id,
                    gender: data.body.gender,
                    place_birth: data.body.place_birth,
                    date_birth: moment(data?.body?.date_birth).format('YYYY-MM-DD h:mm:ss'),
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
                    bootcamp: data?.body?.bootcamp || null,
                }



                // save to table job_seeker
                const saveJobSeeker = await job_seeker.create(payload)
                if (!saveJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }


                // // add experience
                if (data?.body?.department && data?.body?.department?.length > 0) {
                    let arrPayloadDepartemen = []
                    for (let i = 0; i < data?.body?.department?.length; i++) {
                        arrPayloadDepartemen.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            department: data?.body?.department[i],
                            company_name: data?.body?.company_name[i],
                            employment_contract: data?.body?.employment_contract[i],
                            start_working: data?.body?.start_working?.[i] ? moment(data?.body?.start_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_working: data?.body?.end_working?.[i] ? moment(data?.body?.end_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            location: data?.body?.location[i]
                        })
                    }

                    await experience_job_seeker.bulkCreate(arrPayloadDepartemen, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // add education
                if (data?.body?.institute_name && data?.body?.institute_name?.length > 0) {
                    let arrPayloadEducation = []
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {
                        arrPayloadEducation.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            institute_name: data?.body?.institute_name[i],
                            degree: data?.body?.degree[i],
                            education_program: data?.body?.education_program[i],
                            start_study: data?.body?.start_study?.[i] ? moment(data?.body?.start_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_study: data?.body?.end_study?.[i] ? moment(data?.body?.end_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            ipk: data?.body?.ipk[i]
                        })
                    }

                    await education_job_seeker.bulkCreate(arrPayloadEducation, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // // add certificate 
                if (data?.body?.certificate_name && data?.body?.certificate_name?.length > 0) {

                    let arrPayloadCetificate = []

                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        arrPayloadCetificate.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            certificate_name: data?.body?.certificate_name[i],
                            organizer: data?.body?.organizer[i],
                            scores: data?.body?.scores[i] ? data?.body?.scores[i] : null,
                            certificate_year: data?.body?.certificate_year[i],
                        })

                    }

                    await certificate_job_seeker.bulkCreate(arrPayloadCetificate, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // add document
                if (data?.files) {
                    const payloadDocument = {
                        id: uuidv4(),
                        job_seeker_id: saveUsers?.id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }


                    await document_job_seeker.create(payloadDocument)
                }

                // sent email
                const { error, message } = sendEmailHelper.emailSend({ email: data.body.email, name: data.body.fullname, password: passwordGenerate })
                if (error) {
                    return resolve({ error: true, result: message })
                }

                return resolve({ error: null, result: { message: 'success' } })


            } catch (error) {
                reject(error)
            }
        })
    }

    static registrationTalent(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const schema = {
                    fullname: "string",
                    gender: "string",
                    place_birth: "string",
                    date_birth: "string",
                    email: "email",
                    linkedin: "string",
                    handphone: "string",
                    residential_address: "string",
                    address_on_identity_card: "string",
                    marital_status: "string",
                    identity_number: "string",
                    work_position: "string",
                    password: "string",
                    emergency_number: "string",
                    emergency_name: "string",
                    emergency_status: "string",
                }
                const checkValidate = validates.validate(data.body, schema)

                // check password 
                if (req?.body?.confirm_password !== req?.body?.password) return res.status(400).json({ message: 'password dan confirm_password tidak sama' })

                // required cv
                if (data?.files?.curriculum_vitae?.length < 1) return resolve({ error: true, result: { message: 'curriculum vitae is required' } })
                // required photo
                if (data?.files?.photo?.length < 1) return resolve({ error: true, result: { message: 'photo is required' } })




                const payloadSend = {
                    name: data.body.fullname,
                    email: data.body.email,
                    password: sha256(data?.body?.password),
                    role: 'jobseeker',
                    photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                    mitra_id: data?.decoded?.mitraId
                }

                // create to users
                const saveUsers = await users.create(payloadSend)
                if (!saveUsers) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // validasi harus ada 1 pendidikan
                if (!data?.body?.institute_name && data?.body?.institute_name?.length < 1) return resolve({ error: true, result: { message: 'harap masukan pendidikan minimal 1 pendidikan terakhir' } })

                const payload = {
                    id: uuidv4(),
                    user_id: saveUsers?.id,
                    gender: data.body.gender,
                    place_birth: data.body.place_birth,
                    date_birth: moment(data?.body?.date_birth).format('YYYY-MM-DD h:mm:ss'),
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
                    bootcamp: data?.body?.bootcamp || null,
                }



                // save to table job_seeker
                const saveJobSeeker = await job_seeker.create(payload)
                if (!saveJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }


                // // add experience
                if (data?.body?.department && data?.body?.department?.length > 0) {
                    let arrPayloadDepartemen = []
                    for (let i = 0; i < data?.body?.department?.length; i++) {
                        arrPayloadDepartemen.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            department: data?.body?.department[i],
                            company_name: data?.body?.company_name[i],
                            employment_contract: data?.body?.employment_contract[i],
                            start_working: data?.body?.start_working?.[i] ? moment(data?.body?.start_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_working: data?.body?.end_working?.[i] ? moment(data?.body?.end_working?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            location: data?.body?.location[i]
                        })
                    }

                    await experience_job_seeker.bulkCreate(arrPayloadDepartemen, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // add education
                if (data?.body?.institute_name && data?.body?.institute_name?.length > 0) {
                    let arrPayloadEducation = []
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {
                        arrPayloadEducation.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            institute_name: data?.body?.institute_name[i],
                            degree: data?.body?.degree[i],
                            education_program: data?.body?.education_program[i],
                            start_study: data?.body?.start_study?.[i] ? moment(data?.body?.start_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            end_study: data?.body?.end_study?.[i] ? moment(data?.body?.end_study?.[i]).format('YYYY-MM-DD h:mm:ss') : null,
                            ipk: data?.body?.ipk[i]
                        })
                    }

                    await education_job_seeker.bulkCreate(arrPayloadEducation, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // // add certificate 
                if (data?.body?.certificate_name && data?.body?.certificate_name?.length > 0) {

                    let arrPayloadCetificate = []

                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        arrPayloadCetificate.push({
                            id: uuidv4(),
                            job_seeker_id: saveUsers?.id,
                            certificate_name: data?.body?.certificate_name[i],
                            organizer: data?.body?.organizer[i],
                            scores: data?.body?.scores[i] ? data?.body?.scores[i] : null,
                            certificate_year: data?.body?.certificate_year[i],
                        })

                    }

                    await certificate_job_seeker.bulkCreate(arrPayloadCetificate, {
                        validate: true,
                        individualHooks: true
                    });
                }

                // add document
                if (data?.files) {
                    const payloadDocument = {
                        id: uuidv4(),
                        job_seeker_id: saveUsers?.id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }


                    await document_job_seeker.create(payloadDocument)
                }


                return resolve({ error: null, result: { message: 'success' } })


            } catch (error) {
                reject(error)
            }
        })
    }

}
module.exports = authHelper