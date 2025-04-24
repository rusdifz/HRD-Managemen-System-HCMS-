const { sequelize, employee, users, job_provider, document_job_seeker, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, remuneration_detail, remuneration_batch, employee_deduction_payment, employee_addition_payment, remuneration_attachment, remuneration_calculates, remuneration_feedback, remuneration_simulation } = require("../../models/index")
const { nanoid } = require('nanoid');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment')
const { Sequelize } = require('sequelize');
const XLSX = require('xlsx');
const path = require('path')
const fs = require('fs');
const configEnv = process.env
const Op = Sequelize.Op;

class remunerationHelper {

    static getListEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const whereClouse = {}


                // jika ada remunerasi maka munculkan list karyawan yang beum di pilih saja
                let whereNotIn = []

                if (data?.batch_remuneration_id) {
                    const getRemunerationDetail = await remuneration_detail.findAll({
                        where: {
                            batch_remuneration_id: data?.batch_remuneration_id,
                        },
                        include: [
                            {
                                model: employee, as: 'employee_master',
                                include: [
                                    {
                                        model: users, as: 'employee_data',
                                        attributes: ['id'],

                                    }
                                ],
                                attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id'],
                            }
                        ],
                        attributes: ['id', 'request_type', 'employee_id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id']
                    })

                    if (!getRemunerationDetail) {
                        return resolve({ error: true, result: { message: 'id tidak valid' } })
                    }

                    getRemunerationDetail.forEach(valDetails => {
                        whereNotIn.push(valDetails.employee_master.employee_data.id)
                        // notIn
                    });

                    if (whereNotIn && whereNotIn.length > 0) {
                        whereClouse.id = { [Op.notIn]: whereNotIn }
                    }
                }

                if (data.params) {
                    whereClouse.name = { [Op.like]: `%${data?.params}%` }
                }
                const getEmployee = await employee.findAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_active: 'active'
                    },
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['name'],
                            where: whereClouse
                        }
                    ],
                    attributes: ['id', 'new_hiring'],
                    order: [['createdAt', 'asc']]
                })

                if (!getEmployee) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }
                let arrExisting = []
                let arrHiring = []


                for (let i = 0; i < getEmployee.length; i++) {
                    const is_hiring = getEmployee[i]?.dataValues?.new_hiring;

                    if (is_hiring === 'true') {
                        const objNewHiring = {
                            employee_id: getEmployee[i]?.dataValues?.id,
                            employee_name: getEmployee[i]?.dataValues?.employee_data?.name
                        }
                        arrHiring.push(objNewHiring)


                    } else {
                        const objExisting = {
                            employee_id: getEmployee[i]?.dataValues?.id,
                            employee_name: getEmployee[i]?.dataValues?.employee_data?.name
                        }
                        arrExisting.push(objExisting)

                    }

                }
                let dataAll = {
                    batch_remuneration_id: data?.batch_remuneration_id ? data?.batch_remuneration_id : null,
                    existing: arrExisting?.length > 0 ? arrExisting : null,
                    new_hiring: arrHiring?.length > 0 ? arrHiring : null
                }

                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static pickEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get name jobprovider
                const getJobProvider = await job_provider.findByPk(data.job_provider_id, {
                    attributes: ['name']
                })
                const batcNumber = `${getJobProvider.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYYYMMDD')}`.toLowerCase();

                const payloadBatch = {
                    id: nanoid(),
                    job_provider_id: data.job_provider_id,
                    bacth_name: batcNumber,
                    member_jobprovider_id: data.member_id,
                    is_status: 'draft'
                }

                const saveBatch = await remuneration_batch.create(payloadBatch)

                if (!saveBatch) {
                    return resolve({ error: true, result: { message: 'save batch gagal' } })
                }

                if (data?.body?.employee_id && data?.body?.employee_id.length > 0) {
                    const body = data?.body?.employee_id
                    for (let i = 0; i < body.length; i++) {
                        const payloadsendDetailRemunetation = {
                            id: nanoid(),
                            batch_remuneration_id: payloadBatch.id,
                            request_type: null,
                            employee_id: body[i],
                            employee_type: null,
                            salary: null,
                            start_date: null,
                            end_data: null,
                            job_specialist_id: null,
                            job_level_id: null

                        }
                        const saveDetail = await remuneration_detail.create(payloadsendDetailRemunetation)
                    }
                }

                resolve({ error: null, result: { message: 'success', data: { batch_remuneration_id: payloadBatch.id } } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static addEmployeeRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                if (data?.body?.employee_id && data?.body?.employee_id.length > 0) {
                    const body = data?.body?.employee_id
                    for (let i = 0; i < body.length; i++) {
                        const payloadsendDetailRemunetation = {
                            id: nanoid(),
                            batch_remuneration_id: data?.batch_remuneration_id,
                            request_type: null,
                            employee_id: body[i],
                            employee_type: null,
                            salary: null,
                            start_date: null,
                            end_data: null,
                            job_specialist_id: null,
                            job_level_id: null

                        }
                        const saveDetail = await remuneration_detail.create(payloadsendDetailRemunetation)
                    }
                }
                resolve({ error: null, result: { message: 'success', data: { batch_remuneration_id: data?.batch_remuneration_id } } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static detailRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const whereClouse = {}
                const whereClauseEmployeeMaster = {}
                if (data.employee_name) {
                    whereClouse.name = { [Op.like]: `%${data?.employee_name}%` }

                    // ambil id job_seeker agar "employee_master" menyesuakan filter 
                    const getUser = await users.findAll({
                        where: whereClouse,
                        attributes: ['id']
                    })

                    let arrJobSeekerId = []

                    // ckeck jika ada maka push arrJobSeekerId
                    if (getUser && getUser.length > 0) {
                        getUser.forEach(valUser => {
                            arrJobSeekerId.push(valUser.id)
                        });
                    }

                    // set where clouse untuk "employee_master"
                    if (arrJobSeekerId.length > 0) {
                        whereClauseEmployeeMaster.job_seeker_id = { [Op.in]: arrJobSeekerId }
                    }
                }



                // get remuneration batch
                const getRemunerationBatch = await remuneration_batch.findByPk(data.batch_remuneration_id)

                if (!getRemunerationBatch) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                let have_simulation = false
                if (getRemunerationBatch.files) {
                    have_simulation = true
                }
                const getRemunerationDetail = await remuneration_detail.findAll({
                    where: {
                        batch_remuneration_id: data.batch_remuneration_id,
                    },
                    include: [
                        {
                            model: employee, as: 'employee_master',
                            include: [
                                {
                                    model: users, as: 'employee_data',
                                    attributes: ['name'],
                                    where: whereClouse,
                                    include: [
                                        {
                                            model: document_job_seeker, as: 'data_document',
                                            attributes: ['photo']
                                        }
                                    ],

                                }
                            ],
                            attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id'],
                            where: whereClauseEmployeeMaster
                        }
                    ],
                    attributes: ['id', 'request_type', 'employee_id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id']
                })

                if (!getRemunerationDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }
                let dataALl = []
                for (let i = 0; i < getRemunerationDetail.length; i++) {

                    const objData = {
                        id: getRemunerationDetail[i]?.id,
                        employee_photo: getRemunerationDetail[i]?.employee_master?.employee_data?.dataValues?.data_document[0]?.photo || null,
                        employee_name: getRemunerationDetail[i]?.employee_master?.employee_data?.name,
                        employee_type: getRemunerationDetail[i]?.dataValues?.employee_type ? getRemunerationDetail[i]?.dataValues?.employee_type : getRemunerationDetail[i]?.employee_master?.employee_type,
                        salary: getRemunerationDetail[i]?.dataValues?.salary ? getRemunerationDetail[i]?.dataValues?.salary : getRemunerationDetail[i]?.employee_master?.salary,
                        start_date: getRemunerationDetail[i]?.dataValues?.start_date ? moment(getRemunerationDetail[i]?.dataValues?.start_date).format('YYYY-MM-DD') : moment(getRemunerationDetail[i]?.employee_master?.start_date).format('YYYY-MM-DD'),
                        end_date: getRemunerationDetail[i]?.dataValues?.end_date ? moment(getRemunerationDetail[i]?.dataValues?.end_date).format('YYYY-MM-DD') : moment(getRemunerationDetail[i]?.employee_master?.end_date).format('YYYY-MM-DD'),
                        request_type: getRemunerationDetail[i]?.dataValues?.request_type ? getRemunerationDetail[i]?.dataValues?.request_type : null,

                    }
                    dataALl.push(objData)
                }

                const getSimulation = await remuneration_simulation.findOne(
                    {
                        where: {
                            batch_remuneration_id: data.batch_remuneration_id
                        },
                        attributes: ['budget_this_month', 'budget_count_contract']
                    },
                )

                const { count, row } = await employee.findAndCountAll({
                    where: {
                        job_provider_id: data?.job_provider_id,
                        is_active: "active"
                    }
                })

                const master_data = [
                    {
                        name: "New Hiring"
                    },
                    {
                        name: "Salary"
                    },
                    {
                        name: "Duration"
                    },
                    {
                        name: "Contract"
                    },
                    {
                        name: "Resign"
                    },
                ]
                resolve({
                    error: null, result: {
                        message: 'success',
                        data:
                        {
                            btn_attacment: true,
                            batch_remuneration_id: data.batch_remuneration_id,
                            have_simulation: have_simulation,
                            created_at: moment(getRemunerationBatch.createdAt).format('YYYY-MM-DD'),
                            count_employee_active: count,
                            employee_list: dataALl, master_data: master_data,
                            simulation: {
                                this_mount: Number(getSimulation?.budget_this_month) || 0,
                                this_contract: Number(getSimulation?.budget_count_contract) || 0,
                            }
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await remuneration_batch.findByPk(data?.batch_remuneration_id)
                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // check detail remuneration
                const getDetailRemunration = await remuneration_detail.findAll({
                    where: {
                        batch_remuneration_id: data?.batch_remuneration_id
                    }
                })

                if (getDetailRemunration?.length > 0) {
                    // hapus detail remuneration
                    const getDetailRemunration = await remuneration_detail.destroy({
                        where: {
                            batch_remuneration_id: data?.batch_remuneration_id
                        }
                    })
                }



                // check attachment remuneration
                const checkAttachment = await remuneration_attachment.findAll({
                    where: {
                        batch_remuneration_id: data?.batch_remuneration_id
                    }
                })

                if (checkAttachment?.length > 0) {
                    for (let a = 0; a < checkAttachment.length; a++) {
                        // hapus files
                        fs.unlink(checkAttachment[a]?.dataValues.files?.split(configEnv.base_url)[1], (err) => {
                            if (err) {
                                console.error('Error saat menghapus file:', err);
                                return;
                            }
                            console.log('hapus file success dan update success');
                        });
                    }

                    // hapus attachment remuneration
                    const checkAttachment = await remuneration_attachment.destroy({
                        where: {
                            batch_remuneration_id: data?.batch_remuneration_id
                        }
                    })
                }


                const deleteBatchRemuneration = await checkData.destroy()
                if (!deleteBatchRemuneration) {
                    return resolve({ error: true, result: { message: 'delete draft error' } })
                }

                resolve({ error: null, result: { message: 'success' } })
                // console.log(checkData);
            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteListRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const chechData = await remuneration_detail.findByPk(data.remunerasi_detail_id)
                if (!chechData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const deleteDetail = await chechData.destroy()
                if (!deleteDetail) {
                    return resolve({ error: true, result: { message: 'hapus gagal' } })
                }
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static detailListRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getDetail = await remuneration_detail.findByPk(data.remunerasi_detail_id)
                if (!getDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }
                // get data existing employee
                const getExisting = await employee.findByPk(getDetail?.employee_id, {
                    attributes: ['id', 'job_level_id', 'job_specialist_id', 'employee_type', 'salary', 'start_date', 'end_date']
                })


                const objData = {
                    remunerasi_detail_id: data.remunerasi_detail_id,
                    employee_id: getExisting?.id,
                    start_date: moment(getExisting?.start_date).format('YYYY-MM-DD'),
                    end_date: moment(getExisting?.end_date).format('YYYY-MM-DD'),
                    job_specialist_id: getExisting?.job_specialist_id,
                    job_level_id: getExisting?.job_level_id,
                    employee_type: getExisting?.employee_type,
                    salary: getExisting?.salary,
                    addition_data: null,
                    deduction_data: null,
                }

                const objDataAfter = {
                    remunerasi_detail_id: data.remunerasi_detail_id,
                    employee_id: getExisting?.id,
                    start_date: getDetail?.start_date ? moment(getDetail?.start_date).format('YYYY-MM-DD') : null,
                    end_date: getDetail?.end_date ? moment(getDetail?.end_date).format('YYYY-MM-DD') : null,
                    job_specialist_id: getDetail?.job_specialist_id ? getDetail?.job_specialist_id : null,
                    job_level_id: getDetail?.job_level_id ? getDetail?.job_level_id : null,
                    employee_type: getDetail?.employee_type ? getDetail?.employee_type : null,
                    salary: getDetail?.salary ? getDetail?.salary : null,
                }
                // get data addition 
                const getAddtionData = await employee_addition_payment.findAll({
                    where: {
                        employee_id: getDetail?.employee_id,
                        batch_remuneration_id: getDetail?.batch_remuneration_id,
                    },
                    attributes: ['title', 'note', 'amount'],
                    order: [['createdAt', 'asc']]
                })

                if (getAddtionData?.length > 0) {
                    let arrAddition = []
                    getAddtionData.forEach(valAddition => {
                        const objAddition = {
                            title: valAddition?.title,
                            note: valAddition?.note,
                            amount: valAddition?.amount,
                        }
                        arrAddition.push(objAddition)
                    });
                    objData.addition_data = arrAddition
                }

                // get data deduction
                const getDeductionData = await employee_deduction_payment.findAll({
                    where: {
                        employee_id: getDetail?.employee_id,
                        batch_remuneration_id: getDetail?.batch_remuneration_id,
                    },
                    attributes: ['title', 'note', 'amount'],
                    order: [['createdAt', 'asc']]
                })

                if (getDeductionData?.length > 0) {
                    let arrDeduction = []
                    getDeductionData.forEach(valDeduction => {
                        const objDeduction = {
                            title: valDeduction?.title,
                            note: valDeduction?.note,
                            amount: valDeduction?.amount,
                        }
                        arrDeduction.push(objDeduction)
                    });
                    objData.deduction_data = arrDeduction
                }

                let dataAll = {
                    data_existing: objData,
                    data_after: objDataAfter,
                    master_data: {}
                }

                // get mastar master_job_specialists
                const masterJobSpecialist = await master_job_specialists.findAll({
                    where: {
                        status: 'Active'
                    },
                    attributes: ['id', 'job_specialist_name'],
                    order: [['job_specialist_name', 'asc']],
                })

                dataAll.master_data.job_specialist = masterJobSpecialist

                // get mastar master_job_level
                const masterJobLevel = await master_job_levels.findAll({
                    where: {
                        status: 'Active'
                    },
                    attributes: ['id', 'job_level_name'],
                    order: [['job_level_name', 'asc']]
                })

                const masterAddtion = [
                    {
                        name: "Lembur",
                        value: "lembur"
                    },
                    {
                        name: "Bonus",
                        value: "bonus"
                    },
                    {
                        name: "Repel",
                        value: "repel"
                    },
                    {
                        name: "Tunjangan Hari Raya",
                        value: "tunjangan hari raya"
                    },
                    {
                        name: "Kopensasi Akhir Kontrak",
                        value: "kopensasi akhir kontrak"
                    },
                    {
                        name: "Lain - Lain",
                        value: "lain - lain"
                    },

                ]
                dataAll.master_data.master_addition_category = masterAddtion

                const masterDeduction = [
                    {
                        name: "Kliring",
                        value: "kliring"
                    },
                    {
                        name: "Potongan Absen",
                        value: "potongan absen"
                    },
                    {
                        name: "Lain - Lain",
                        value: "lain - lain"
                    },
                ]
                dataAll.master_data.master_deduction_category = masterDeduction

                const masterEmployeeType = [
                    {
                        name: "Kontrak",
                        value: "kontrak"
                    },
                    {
                        name: "Freelance",
                        value: "freelance"
                    },
                    {
                        name: "Magang",
                        value: "magang"
                    },
                    {
                        name: "Probation",
                        value: "probation"
                    },
                ]
                dataAll.master_data.master_employee_type = masterEmployeeType
                dataAll.master_data.job_level = masterJobLevel
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static updateListRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // console.log(data);
                const checkData = await remuneration_detail.findByPk(data?.remunerasi_detail_id)
                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const payloadSendUpdateDetail = {
                    employee_type: data.body.employee_type ? data.body.employee_type : null,
                    salary: data.body.salary ? data.body.salary : null,
                    start_date: data?.body?.start_date ? moment(data?.body?.start_date).format('YYYY-MM-DD') : null,
                    end_date: data?.body?.end_date ? moment(data?.body?.end_date).format('YYYY-MM-DD') : null,
                    job_specialist_id: data.body.job_specialist_id ? data.body.job_specialist_id : null,
                    job_level_id: data.body.job_level_id ? data.body.job_level_id : null,
                    process: "true",
                }

                // update detail remuneration
                const updateDetail = await checkData.update(payloadSendUpdateDetail)


                if (!updateDetail) {
                    return resolve({ error: true, result: { message: 'update gagal' } })
                }

                // check addition payment
                if (data?.body?.addition_payment && data?.body?.addition_payment.length > 0) {
                    const bodyAdditionPayment = data?.body?.addition_payment

                    // check data 
                    const checkAxistingAddtion = await employee_addition_payment.findAll({
                        where: {
                            batch_remuneration_id: checkData?.batch_remuneration_id,
                            employee_id: checkData?.employee_id,
                        }
                    })

                    if (checkAxistingAddtion?.length > 0) {
                        // check data 
                        const deleteAxistingAddtion = await employee_addition_payment.destroy({
                            where: {
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                            }
                        })

                        for (let a = 0; a < bodyAdditionPayment.length; a++) {

                            const payloadSendAdditionPayment = {
                                id: nanoid(),
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                                title: bodyAdditionPayment[a]?.title,
                                note: bodyAdditionPayment[a]?.note,
                                amount: bodyAdditionPayment[a]?.amount,
                                is_used: "available",
                                status: "pending"
                            }

                            // save to addtion payment
                            const saveAddtionPayment = await employee_addition_payment.create(payloadSendAdditionPayment)

                        }
                    } else {
                        for (let a = 0; a < bodyAdditionPayment.length; a++) {

                            const payloadSendAdditionPayment = {
                                id: nanoid(),
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                                title: bodyAdditionPayment[a]?.title,
                                note: bodyAdditionPayment[a]?.note,
                                amount: bodyAdditionPayment[a]?.amount,
                                is_used: "available",
                                status: "pending"
                            }

                            // save to addtion payment
                            const saveAddtionPayment = await employee_addition_payment.create(payloadSendAdditionPayment)

                        }
                    }
                }

                // check deduction payment
                if (data?.body?.deduction_payment && data?.body?.deduction_payment.length > 0) {
                    const bodyDeductionPayment = data?.body?.deduction_payment
                    // check data 
                    const checkAxistingDeduction = await employee_deduction_payment.findAll({
                        where: {
                            batch_remuneration_id: checkData?.batch_remuneration_id,
                            employee_id: checkData?.employee_id,
                        }
                    })

                    if (checkAxistingDeduction?.length > 0) {
                        // hapus data 
                        const deleteAxistingDeduction = await employee_deduction_payment.destroy({
                            where: {
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                            }
                        })

                        for (let b = 0; b < bodyDeductionPayment.length; b++) {

                            const payloadSendDeductionPayment = {
                                id: nanoid(),
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                                title: bodyDeductionPayment[b]?.title,
                                note: bodyDeductionPayment[b]?.note,
                                amount: bodyDeductionPayment[b]?.amount,
                                is_used: "available",
                                status: "pending"
                            }
                            // save to deduction payment
                            const saveDeductionPayment = await employee_deduction_payment.create(payloadSendDeductionPayment)
                        }
                    } else {
                        for (let b = 0; b < bodyDeductionPayment.length; b++) {

                            const payloadSendDeductionPayment = {
                                id: nanoid(),
                                batch_remuneration_id: checkData?.batch_remuneration_id,
                                employee_id: checkData?.employee_id,
                                title: bodyDeductionPayment[b]?.title,
                                note: bodyDeductionPayment[b]?.note,
                                amount: bodyDeductionPayment[b]?.amount,
                                is_used: "available",
                                status: "pending"
                            }
                            // save to deduction payment
                            const saveDeductionPayment = await employee_deduction_payment.create(payloadSendDeductionPayment)
                        }
                    }

                }

                resolve({ error: null, result: { message: 'success', data: { remunerasi_detail_id: data.remunerasi_detail_id } } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static updateRequestTypeRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // check data 
                const checkData = await remuneration_detail.findByPk(data?.remunerasi_detail_id)
                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // update 
                const updateRequestType = await checkData.update({
                    request_type: data?.body?.request_type
                })

                if (!updateRequestType) {
                    return resolve({ error: true, result: { message: 'update request type gagal' } })
                }
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static saveAttachmentRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const files = data.file_attachment
                if (!files) {
                    return resolve({ error: true, result: { message: 'file tidak ada' } })
                }
                const payloadSend = {
                    id: nanoid(),
                    batch_remuneration_id: data.batch_remuneration_id,
                    files: `${configEnv.base_url}${files.file_attachment[0].path}`

                }

                // save to remuneration attachment
                const saveFile = await remuneration_attachment.create(payloadSend)
                if (!saveFile) {
                    return resolve({ error: true, result: { message: 'upload gagal' } })
                }
                resolve({ error: null, result: { message: 'success' } })

            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getAttachmentRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                //    get list attachment
                const getAttachment = await remuneration_attachment.findAll({
                    where: {
                        batch_remuneration_id: data?.batch_remuneration_id
                    },
                    attributes: ['id', 'files'],
                    order: [['createdAt', 'asc']]
                })
                if (!getAttachment) {
                    return resolve({ error: true, result: { message: 'error get attachment' } })
                }
                resolve({ error: null, result: { message: 'success', data: getAttachment ? getAttachment : null } })

            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteAttachmentRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkData = await remuneration_attachment.findByPk(data?.attachment_id)
                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }


                // hapus files
                fs.unlink(checkData?.files?.split(configEnv.base_url)[1], (err) => {
                    if (err) {
                        console.error('Error saat menghapus file:', err);
                        return;
                    }
                    console.log('hapus file success dan update success');
                });

                // hapus row
                const deletedRow = await checkData.destroy()
                if (!deletedRow) {
                    return resolve({ error: true, result: { message: "deletet files error" } })
                }
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getRemunerationByStatus(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const whereClouse = {
                    job_provider_id: data.job_provider_id,
                }


                if (data.status == "approved") {
                    whereClouse.is_status = { [Op.in]: ['approved', 'revised'] }
                } else {
                    whereClouse.is_status = data.status
                }
                // get remuneration
                const getRemuneration = await remuneration_batch.findAll({
                    where: whereClouse,
                    order: [['createdAt', 'desc']]
                })

                if (!getRemuneration) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }


                // get Job_provider
                const jobProvider = await job_provider.findByPk(data.job_provider_id)

                let dataAll = []
                // getRemuneration.forEach(async (valData) => {
                for (let a = 0; a < getRemuneration.length; a++) {


                    // console.log(valData?.is_status, 'is_status');
                    let objData = {
                        batch_remuneration_id: getRemuneration[a]?.dataValues.id,
                        job_provider_name: jobProvider?.name,
                        date: `${moment(getRemuneration[a]?.dataValues.createdAt).format('DD MMM YYYY')} || ${moment(getRemuneration[a]?.dataValues.createdAt).format('HH:SS')}`,
                        status: getRemuneration[a]?.is_status
                    }
                    if (data.status === "rejected") {


                        // checkFeedback
                        const getFeedback = await remuneration_feedback.findOne({
                            where: {
                                batch_remuneration_id: getRemuneration[a]?.dataValues.id,
                                type_feedback: { [Op.in]: ['rejected', 'reject'] }
                            },
                            attributes: ['note']
                        })

                        objData.note = getFeedback?.note ? getFeedback?.note : null
                    }
                    dataAll.push(objData)
                };
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static requestApprovalRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // check status
                const checkStatus = await remuneration_batch.findByPk(data.batch_remuneration_id)

                if (!checkStatus) return resolve({ error: true, result: { message: "id tidak valid" } })


                const monthNumber = moment(new Date()).format('MM')
                const yearNumber = moment(new Date()).format('YYYY');

                let isStatus = "pending"
                if (checkStatus?.is_status === "revised") {
                    // jika status revised maka auto approved
                    // isStatus = "approved"
                    isStatus = "pending"

                    // validate jika bulan berdeda
                    if (moment(checkStatus.createdAt).format('MM') !== monthNumber) return resolve({ error: true, result: { message: 'maaf bulan saat ini berbeda dengan bulan pengajuan' } })

                } else {
                    const checkData = await remuneration_batch.findOne({
                        where: {
                            job_provider_id: data.job_provider_id,
                            is_status: 'approved',
                            [Op.and]: [
                                Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('createdAt')), yearNumber),
                                Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('createdAt')), monthNumber)
                            ]
                        }
                    })

                    if (checkData) return resolve({ error: true, result: { message: 'Sudah Ada Pengajuan pada bulan ini' } })
                }



                // update status 
                const updateStatus = await checkStatus.update({
                    is_status: isStatus,
                    type_setting_document:'semua'
                })

                if (!updateStatus) {
                    return resolve({ error: true, result: { message: 'request gagal' } })
                }


                let arrEmployeeId = []
                // get detail remuneration untuk update status hirring employee
                const getRemunerationDetail = await remuneration_detail.findAll({
                    where: {
                        batch_remuneration_id: data.batch_remuneration_id
                    },
                    attributes: ['employee_id']
                })
                if (!getRemunerationDetail) {
                    return resolve({ error: true, result: { message: 'detail remuneration tidak ditemukan' } })
                }
                getRemunerationDetail.forEach(valEmployee => {
                    arrEmployeeId.push(valEmployee.employee_id)
                });

                if (arrEmployeeId && arrEmployeeId.length > 0) {
                    for (let a = 0; a < arrEmployeeId.length; a++) {

                        const getEmployee = await employee.findOne({
                            where: {
                                id: arrEmployeeId[a],
                                job_provider_id: data.job_provider_id,
                            }
                        })
                        // console.log(getEmployee.new_hiring);
                        if (getEmployee.new_hiring == "true") {

                            // update hirring to false
                            const updateHirringStatus = await getEmployee.update({
                                new_hiring: "false"
                            })
                        }

                    }
                }
                resolve({ error: null, result: { message: 'success' } })

            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static reCreatedRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await remuneration_batch.findOne({
                    where: {
                        id: data.batch_remuneration_id,
                        job_provider_id: data.job_provider_id,
                    }
                })

                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // validasi status approve di bulang yang sama
                // const monthNumber = parseInt(data.params.month, 10);
                const monthNumber = moment(new Date()).format('MM')
                const yearNumber = moment(new Date()).format('YYYY');
                const checkApprove = await remuneration_batch.findOne({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_status: 'approved',
                        [Op.and]: [
                            Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('createdAt')), yearNumber),
                            Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('createdAt')), monthNumber)
                        ]
                    }
                })

                if (checkApprove) return resolve({ error: true, result: { message: 'Terdapat Batch Approved pada bulan ini' } })

                // / check jika status nya reject maka akan membuat batch baru
                if (checkData?.is_status === "rejected") {
                    // get name jobprovider
                    const getJobProvider = await job_provider.findByPk(data.job_provider_id, {
                        attributes: ['name']
                    })
                    const batcNumber = `${getJobProvider.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYYYMMDD')}`.toLowerCase();


                    const payloadBatch = {
                        id: nanoid(),
                        job_provider_id: checkData?.job_provider_id,
                        bacth_name: batcNumber,
                        member_jobprovider_id: checkData?.member_jobprovider_id,
                        is_status: 'draft'
                    }

                    // save new batch
                    const saveBatch = await remuneration_batch.create(payloadBatch)


                    // get detail remuneration 
                    const getRemunerationDetail = await remuneration_detail.findAll({
                        where: {
                            batch_remuneration_id: data.batch_remuneration_id
                        }
                    })

                    if (!getRemunerationDetail) {
                        return resolve({ error: true, result: { message: 'detail remuneration tidak ditemukan' } })
                    }


                    // duplicate detail remuneration
                    for (let a = 0; a < getRemunerationDetail.length; a++) {

                        const payloadsendDetailRemunetation = {
                            id: nanoid(),
                            batch_remuneration_id: payloadBatch.id,
                            request_type: getRemunerationDetail[a]?.dataValues?.request_type ? getRemunerationDetail[a]?.dataValues?.request_type : null,
                            employee_id: getRemunerationDetail[a]?.dataValues?.employee_id ? getRemunerationDetail[a]?.dataValues?.employee_id : null,
                            employee_type: getRemunerationDetail[a]?.dataValues?.employee_type ? getRemunerationDetail[a]?.dataValues?.employee_type : null,
                            salary: getRemunerationDetail[a]?.dataValues?.salary ? getRemunerationDetail[a]?.dataValues?.salary : null,
                            start_date: getRemunerationDetail[a]?.dataValues?.start_date ? moment(getRemunerationDetail[a]?.start_date).format('YYYY-MM-DD') : null,
                            end_data: getRemunerationDetail[a]?.dataValues?.end_date ? moment(getRemunerationDetail[a]?.end_date).format('YYYY-MM-DD') : null,
                            job_specialist_id: getRemunerationDetail[a]?.dataValues?.job_specialist_id ? getRemunerationDetail[a]?.dataValues?.job_specialist_id : null,
                            job_level_id: getRemunerationDetail[a]?.dataValues?.job_level_id ? getRemunerationDetail[a]?.dataValues?.job_level_id : null,
                            process: 'true'

                        }

                        // save duplicate
                        const saveDetail = await remuneration_detail.create(payloadsendDetailRemunetation)

                    }

                    // duplicate attachment remuneration

                    const getAttachment = await remuneration_attachment.findAll({
                        where: {
                            batch_remuneration_id: data.batch_remuneration_id
                        }
                    })

                    if (!getAttachment) {
                        return resolve({ error: true, result: { message: 'attachment remuneration tidak ditemukan' } })
                    }

                    for (let b = 0; b < getAttachment.length; b++) {

                        const payloadSendAttachment = {
                            id: nanoid(),
                            batch_remuneration_id: payloadBatch.id,
                            files: getAttachment[b]?.dataValues.files ? getAttachment[b]?.dataValues.files : null

                        }
                        // save to remuneration attachment
                        const saveFile = await remuneration_attachment.create(payloadSendAttachment)
                    }
                    resolve({ error: null, result: { message: 'success', data: { batch_remuneration_id: payloadBatch.id } } })
                } else {
                    return resolve({ error: true, result: { message: 'remunetation bukan bersatatus reject' } })
                }
            } catch (error) {
                reject(error)
            }
        })
    }

    static sumulationRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {


                // get detail remuneraion 
                const getDetailRemuneration = await remuneration_detail.findAll({
                    where: {
                        batch_remuneration_id: data.batch_remuneration_id
                    },
                    include: [
                        {
                            model: employee, as: 'employee_master',
                            include: [
                                {
                                    model: users, as: 'employee_data',
                                    attributes: ['id', 'name'],

                                }
                            ],
                            attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id'],
                        }
                    ],
                    attributes: ['id', 'request_type', 'employee_id', 'employee_type', 'salary', 'start_date', 'end_date', 'job_specialist_id', 'job_level_id']
                })

                if (!getDetailRemuneration) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // header untuk lembar kerja pertama (bulanan)
                var valColumn = [
                    ['No', 'Nama', 'Tipe Karyawan', 'Tanggal Masuk', 'Tanggal Keluar', 'THP', 'Sisa Kontrak', 'Basic Salary', 'Tujungan Posisi', 'Kompensasi Akhir Kontrak', 'Tunjangan Hari Raya', 'Overtime', 'Repel', 'Bonus', 'Lain - Lain', 'BPJSTK Iuran JKK', 'BPJSTK Iuran JKM', 'BPJSTK Iuran JHT', 'BPJSTK Iuran JP', 'Total Iuran BPSTK', 'Premi BPJSKES', 'Perhitungan Pajak (TER)', 'Pajak', 'Kliring', 'Potongan Absen', 'Lain - Lain', 'BPJSTK Iuran JHT', 'BPJSTK Iuran JP', 'Premi BPJSKES', 'Total Potongan Gaji', 'Nett Salary Karyawan', 'Total Tani'],
                ]


                // header untuk lembar kerja kedua (sisa kontrak)
                var dataSheet2 = [
                    ['No', 'Nama', 'Tipe Karyawan', 'tanggal masuk', 'Tanggal Keluar', 'Durasi Kontrak', 'THP', 'Sisa Kontrak', 'Basic Salary', 'Tujungan Posisi', 'Kompensasi Akhir Kontrak', 'Tunjangan Hari Raya', 'Overtime', 'Repel', 'Bonus', 'Lain - Lain', 'BPJSTK Iuran JKK', 'BPJSTK Iuran JKM', 'BPJSTK Iuran JHT', 'BPJSTK Iuran JP', 'Total Iuran BPSTK', 'Premi BPJSKES', 'Perhitungan Pajak (TER)', 'Pajak', 'Kliring', 'Potongan Absen', 'Lain - Lain', 'BPJSTK Iuran JHT', 'BPJSTK Iuran JP', 'Total Iuran BPSTK', 'Premi BPJSKES', 'Total Potongan Gaji', 'Nett Salary Karyawan', 'Total Tani (Sisa Kontrak)', 'Total Tani (Perbulan)', 'Grand Total Tani'],
                ];

                const getCalculete = await remuneration_calculates.findOne({
                    where: {
                        type_calculate: "Per Bulan"
                    }
                })
                if (!getCalculete) {
                    return resolve({ error: true, result: { message: 'kalkulasi bulanan tidak ditemukan' } })
                }
                const getCalculeteContract = await remuneration_calculates.findOne({
                    where: {
                        type_calculate: "Sisa Kontrak"
                    }
                })

                if (!getCalculeteContract) {
                    return resolve({ error: true, result: { message: 'kalkulasi kontrak tidak ditemukan' } })
                }

                let sum_budget_this_month = 0
                let sum_budget_count_contract = 0
                for (let a = 0; a < getDetailRemuneration.length; a++) {

                    //    get data addition
                    const getAddition = await employee_addition_payment.findAll({
                        where: {
                            batch_remuneration_id: data.batch_remuneration_id,
                            employee_id: getDetailRemuneration[a]?.dataValues?.employee_master.id
                        }
                    })


                    let objAddition = {
                        kompensasi: 0,
                        bonus: 0,
                        lembur: 0,
                        thr: 0,
                        rapel: 0,
                        lain: 0
                    };

                    if (getAddition) {
                        getAddition.forEach(elementAddition => {
                            switch (elementAddition.title) {
                                case "kopensasi akhir kontrak":
                                    console.log('disini 1');
                                    objAddition.kompensasi += Number(elementAddition.amount);
                                    break;
                                case "bonus":
                                    objAddition.bonus += Number(elementAddition.amount);
                                    break;
                                case "lembur":
                                    objAddition.lembur += Number(elementAddition.amount);
                                    break;
                                case "tunjangan hari raya":
                                    objAddition.thr += Number(elementAddition.amount);
                                    break;
                                case "rapel":
                                    objAddition.rapel += Number(elementAddition.amount);
                                    break;
                                case "lain - lain":
                                    objAddition.lain += Number(elementAddition.amount);
                                    break;
                                default:
                                    // Tindakan jika judul tidak dikenali (opsional)
                                    break;
                            }
                        });
                    }

                    //    get data deduction
                    const getDeduction = await employee_deduction_payment.findAll({
                        where: {
                            batch_remuneration_id: data.batch_remuneration_id,
                            employee_id: getDetailRemuneration[a]?.dataValues?.employee_master.id
                        }
                    })

                    let objDeduction = {
                        kliring: 0,
                        potonganAbsen: 0,
                        lain: 0
                    };

                    if (getDeduction) {
                        getDeduction.forEach(elementDeduction => {
                            switch (elementDeduction.title) {
                                case "kliring":
                                    objDeduction.kliring += Number(elementDeduction.amount);
                                    break;
                                case "potongan absen":
                                    objDeduction.potonganAbsen += Number(elementDeduction.amount);
                                    break;
                                case "lain-lain":
                                    objDeduction.lain += Number(elementDeduction.amount);
                                    break;
                                default:
                                    // Tindakan jika judul tidak dikenali (opsional)
                                    break;
                            }
                        });
                    }




                    const thp = Number(getDetailRemuneration[a]?.dataValues?.salary) || Number(getDetailRemuneration[a]?.dataValues?.employee_master.salary)
                    const kompensasi = objAddition.kompensasi
                    const bonus = objAddition.bonus
                    const lembur = objAddition.lembur
                    const thr = objAddition.thr
                    const rapel = objAddition.rapel
                    const lainlain = objAddition.lain
                    const kriling = Number(objDeduction.kliring)
                    const potongan_absen = Number(objDeduction.potonganAbsen)
                    const deduction_lainlain = Number(objDeduction.lain)
                    // const persetaseThp = Number(thp) * getCalculete.basic_salary / 100
                    const persetaseThp = Number(thp) * 80 / 100
                    // const basic_salary = Number(persetaseThp) > 5396761 ? Number(persetaseThp) : 5396761
                    const basic_salary = Number(persetaseThp) > 5396761 ? Number(persetaseThp) : Number(thp) < 5396761 ? Number(thp) : 0
                    // const tunjangan_posisi = Number(thp) * getCalculete.position_allowance / 100
                    const tunjangan_posisi = Number(thp) - Number(basic_salary)
                    const iuaran_jkk_company = basic_salary * getCalculete.bpjstk_jkk_company / 100
                    const iuaran_jkm_company = basic_salary * getCalculete.bpjstk_jkm_company / 100
                    const iuaran_jht_company = basic_salary * getCalculete.bpjstk_jht_company / 100
                    // const iuaran_jp_company = basic_salary * getCalculete.bpjstk_jp_company / 100
                    const iuaran_jp_company = Number(basic_salary) > 10042300 ? 10042300 * getCalculete.bpjstk_jp_company / 100 : Number(basic_salary) * getCalculete.bpjstk_jp_company / 100
                    const total_iuran = iuaran_jkk_company + iuaran_jkm_company + iuaran_jht_company + iuaran_jp_company
                    const premiBPJSKES = basic_salary <= 12000000 ? basic_salary * getCalculete.premi_bpjskes_company / 100 : 480000

                    // sisa kontrak
                    // const basic_salary_contract = Number(persetaseThp) > 5396761 ? Number(persetaseThp) : 5396761
                    const basic_salary_contract = Number(persetaseThp) > 5396761 ? Number(persetaseThp) : Number(thp) < 5396761 ? Number(thp) : 0

                    // const tunjangan_posisi_contract = Number(thp) * getCalculeteContract.position_allowance / 100
                    const tunjangan_posisi_contract = Number(thp) + Number(basic_salary_contract)
                    const iuaran_jkk_company_contract = basic_salary_contract * getCalculeteContract.bpjstk_jkk_company / 100
                    const iuaran_jkm_company_contract = basic_salary_contract * getCalculeteContract.bpjstk_jkm_company / 100
                    const iuaran_jht_company_contract = basic_salary_contract * getCalculeteContract.bpjstk_jht_company / 100
                    // const iuaran_jp_company_contract = basic_salary_contract * getCalculeteContract.bpjstk_jp_company / 100
                    const iuaran_jp_company_contract = Number(basic_salary_contract) > 10042300 ? 10042300 * getCalculeteContract.bpjstk_jp_company / 100 : Number(basic_salary_contract) * getCalculeteContract.bpjstk_jp_company / 100
                    const total_iuran_contract = iuaran_jkk_company_contract + iuaran_jkm_company_contract + iuaran_jht_company_contract + iuaran_jp_company_contract
                    // const premiBPJSKES_contract = basic_salary_contract <= 12000000 ? basic_salary_contract * getCalculeteContract.premi_bpjskes_company / 100 : 480000
                    const premiBPJSKES_contract = basic_salary_contract * getCalculeteContract.premi_bpjskes_company / 100

                    const iuaran_jht_employee_contract = Number(basic_salary_contract) * getCalculeteContract.bpjstk_jht_employee / 100
                    const iuaran_jp_employee_contract = Number(basic_salary_contract) > 9077600 ? 9077600 * getCalculeteContract.bpjstk_jp_employee / 100 : Number(basic_salary_contract) * getCalculeteContract.bpjstk_jp_employee / 100
                    const total_iuran_bpstk_contract = Number(iuaran_jht_employee_contract) + Number(iuaran_jp_employee_contract)
                    // const premi_bpjskes_company_contract = Number(basic_salary_contract) > 12000000 ? 12000000 * getCalculeteContract.premi_bpjskes_employee / 100 : Number(basic_salary_contract) * getCalculeteContract.premi_bpjskes_employee / 100
                    const premi_bpjskes_company_contract = Number(basic_salary_contract) * getCalculeteContract.premi_bpjskes_employee / 100
                    // const tot_potongan_gaji_contract = Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain) + total_iuran_bpstk_contract + premi_bpjskes_company_contract
                    const tot_potongan_gaji_contract = Number(iuaran_jht_employee_contract) + Number(iuaran_jp_employee_contract) + Number(premi_bpjskes_company_contract) + (Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain))

                    // counst pajak ter bulanan
                    const pajak_ter_bulanan = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(iuaran_jkk_company) + Number(iuaran_jkm_company) + Number(premiBPJSKES)
                    // const pajak_ter_bulanan = Number(basic_salary) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(iuaran_jkk_company) + Number(iuaran_jkm_company) + Number(premi_bpjskes_company_contract) + Number(iuaran_jht_employee_contract) + Number(iuaran_jp_employee_contract) + Number(premiBPJSKES_contract)
                    const pajak_ter_sisa_kontrak = Number(basic_salary_contract) + Number(tunjangan_posisi_contract) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(iuaran_jkk_company_contract) + Number(iuaran_jkm_company_contract)



                    let countGrandTotalPajakTer = 0
                    // count total pajak ter bulanan
                    if (pajak_ter_bulanan <= Number(5400000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 0 / 100
                        countGrandTotalPajakTer = 0
                    } else if (Number(5400001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(5650000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 0.25 / 100
                        countGrandTotalPajakTer = 0.25
                    } else if (Number(5650001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(5950000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 0.50 / 100
                        countGrandTotalPajakTer = 0.50
                    } else if (Number(5950001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(6300000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 0.75 / 100
                        countGrandTotalPajakTer = 0.75
                    } else if (Number(6300001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(6750000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 1 / 100
                        countGrandTotalPajakTer = 1
                    } else if (Number(6750001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(7500000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 1.25 / 100
                        countGrandTotalPajakTer = 1.25
                    } else if (Number(7500001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(8550000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 1.50 / 100
                        countGrandTotalPajakTer = 1.50
                    } else if (Number(8550001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(9650000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 1.75 / 100
                        countGrandTotalPajakTer = 1.75
                    } else if (Number(9650001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(10050000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 2 / 100
                        countGrandTotalPajakTer = 2
                    } else if (Number(10050001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(10350000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 2.25 / 100
                        countGrandTotalPajakTer = 2.25
                    } else if (Number(10350001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(10700000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 2.50 / 100
                        countGrandTotalPajakTer = 2.50
                    } else if (Number(10700001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(11050000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 3 / 100
                        countGrandTotalPajakTer = 3
                    } else if (Number(11050001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(11600000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 3.50 / 100
                        countGrandTotalPajakTer = 3.50
                    } else if (Number(11600001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(12500000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 4 / 100
                        countGrandTotalPajakTer = 4
                    } else if (Number(12500001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(13750000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 5 / 100
                        countGrandTotalPajakTer = 5
                    } else if (Number(13750001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(15100000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 6 / 100
                        countGrandTotalPajakTer = 6
                    } else if (Number(15100001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(16950000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 7 / 100
                        countGrandTotalPajakTer = 7
                    } else if (Number(16950001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(19750000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 8 / 100
                        countGrandTotalPajakTer = 8
                    } else if (Number(19750001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(24150000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 9 / 100
                        countGrandTotalPajakTer = 9
                    } else if (Number(24150001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(26450000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 10 / 100
                        countGrandTotalPajakTer = 10
                    } else if (Number(26450001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(28000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 11 / 100
                        countGrandTotalPajakTer = 11
                    } else if (Number(28000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(30050000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 12 / 100
                        countGrandTotalPajakTer = 12
                    } else if (Number(30050001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(32400000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 13 / 100
                        countGrandTotalPajakTer = 13
                    } else if (Number(32400001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(35400000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 14 / 100
                        countGrandTotalPajakTer = 14
                    } else if (Number(35400001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(39100000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 15 / 100
                        countGrandTotalPajakTer = 15
                    } else if (Number(39100000) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(43850000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 16 / 100
                        countGrandTotalPajakTer = 16
                    } else if (Number(43850001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(47800000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 17 / 100
                        countGrandTotalPajakTer = 17
                    } else if (Number(47800000) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(51400000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 18 / 100
                        countGrandTotalPajakTer = 18
                    } else if (Number(51400000) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(56300000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 19 / 100
                        countGrandTotalPajakTer = 19
                    } else if (Number(56300001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(62200000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 20 / 100
                        countGrandTotalPajakTer = 20
                    } else if (Number(62200001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(68600000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 21 / 100
                        countGrandTotalPajakTer = 21
                    } else if (Number(68600001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(77500000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 22 / 100
                        countGrandTotalPajakTer = 22
                    } else if (Number(77500001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(89000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 23 / 100
                        countGrandTotalPajakTer = 23
                    } else if (Number(89000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(103000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 24 / 100
                        countGrandTotalPajakTer = 24
                    } else if (Number(103000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(125000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 25 / 100
                        countGrandTotalPajakTer = 25
                    } else if (Number(125000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(157000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 26 / 100
                        countGrandTotalPajakTer = 26
                    } else if (Number(157000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(206000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 27 / 100
                        countGrandTotalPajakTer = 27
                    } else if (Number(206000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(337000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 28 / 100
                        countGrandTotalPajakTer = 28
                    } else if (Number(337000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(454000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 29 / 100
                        countGrandTotalPajakTer = 29
                    } else if (Number(454000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(550000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 30 / 100
                        countGrandTotalPajakTer = 30
                    } else if (Number(550000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(695000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 31 / 100
                        countGrandTotalPajakTer = 31
                    } else if (Number(695000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(910000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 32 / 100
                        countGrandTotalPajakTer = 32
                    } else if (Number(910000001) <= pajak_ter_bulanan && pajak_ter_bulanan <= Number(1400000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 33 / 100
                        countGrandTotalPajakTer = 33
                    } else if (pajak_ter_bulanan >= Number(1400000000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_bulanan) * 34 / 100
                        countGrandTotalPajakTer = 34
                    }

                    let countGrandTotalPajakTerSisaKontrak = 0
                    // count total pajak ter bulanan
                    if (pajak_ter_sisa_kontrak <= Number(5400000)) {
                        // countGrandTotalPajakTer = Number(pajak_ter_sisa_kontrak) * 0 / 100
                        countGrandTotalPajakTerSisaKontrak = 0
                    } else if (Number(5400001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(5650000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 0.25 / 100
                        countGrandTotalPajakTerSisaKontrak = 0.25
                    } else if (Number(5650001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(5950000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 0.50 / 100
                        countGrandTotalPajakTerSisaKontrak = 0.50
                    } else if (Number(5950001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(6300000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 0.75 / 100
                        countGrandTotalPajakTerSisaKontrak = 0.75
                    } else if (Number(6300001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(6750000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 1 / 100
                        countGrandTotalPajakTerSisaKontrak = 1
                    } else if (Number(6750001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(7500000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 1.25 / 100
                        countGrandTotalPajakTerSisaKontrak = 1.25
                    } else if (Number(7500001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(8550000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 1.50 / 100
                        countGrandTotalPajakTerSisaKontrak = 1.50
                    } else if (Number(8550001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(9650000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 1.75 / 100
                        countGrandTotalPajakTerSisaKontrak = 1.75
                    } else if (Number(9650001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(10050000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 2 / 100
                        countGrandTotalPajakTerSisaKontrak = 2
                    } else if (Number(10050001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(10350000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 2.25 / 100
                        countGrandTotalPajakTerSisaKontrak = 2.25
                    } else if (Number(10350001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(10700000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 2.50 / 100
                        countGrandTotalPajakTerSisaKontrak = 2.50
                    } else if (Number(10700001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(11050000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 3 / 100
                        countGrandTotalPajakTerSisaKontrak = 3
                    } else if (Number(11050001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(11600000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 3.50 / 100
                        countGrandTotalPajakTerSisaKontrak = 3.50
                    } else if (Number(11600001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(12500000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 4 / 100
                        countGrandTotalPajakTerSisaKontrak = 4
                    } else if (Number(12500001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(13750000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 5 / 100
                        countGrandTotalPajakTerSisaKontrak = 5
                    } else if (Number(13750001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(15100000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 6 / 100
                        countGrandTotalPajakTerSisaKontrak = 6
                    } else if (Number(15100001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(16950000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 7 / 100
                        countGrandTotalPajakTerSisaKontrak = 7
                    } else if (Number(16950001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(19750000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 8 / 100
                        countGrandTotalPajakTerSisaKontrak = 8
                    } else if (Number(19750001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(24150000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 9 / 100
                        countGrandTotalPajakTerSisaKontrak = 9
                    } else if (Number(24150001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(26450000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 10 / 100
                        countGrandTotalPajakTerSisaKontrak = 10
                    } else if (Number(26450001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(28000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 11 / 100
                        countGrandTotalPajakTerSisaKontrak = 11
                    } else if (Number(28000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(30050000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 12 / 100
                        countGrandTotalPajakTerSisaKontrak = 12
                    } else if (Number(30050001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(32400000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 13 / 100
                        countGrandTotalPajakTerSisaKontrak = 13
                    } else if (Number(32400001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(35400000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 14 / 100
                        countGrandTotalPajakTerSisaKontrak = 14
                    } else if (Number(35400001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(39100000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 15 / 100
                        countGrandTotalPajakTerSisaKontrak = 15
                    } else if (Number(39100000) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(43850000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 16 / 100
                        countGrandTotalPajakTerSisaKontrak = 16
                    } else if (Number(43850001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(47800000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 17 / 100
                        countGrandTotalPajakTerSisaKontrak = 17
                    } else if (Number(47800000) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(51400000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 18 / 100
                        countGrandTotalPajakTerSisaKontrak = 18
                    } else if (Number(51400000) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(56300000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 19 / 100
                        countGrandTotalPajakTerSisaKontrak = 19
                    } else if (Number(56300001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(62200000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 20 / 100
                        countGrandTotalPajakTerSisaKontrak = 20
                    } else if (Number(62200001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(68600000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 21 / 100
                        countGrandTotalPajakTerSisaKontrak = 21
                    } else if (Number(68600001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(77500000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 22 / 100
                        countGrandTotalPajakTerSisaKontrak = 22
                    } else if (Number(77500001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(89000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 23 / 100
                        countGrandTotalPajakTerSisaKontrak = 23
                    } else if (Number(89000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(103000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 24 / 100
                        countGrandTotalPajakTerSisaKontrak = 24
                    } else if (Number(103000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(125000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 25 / 100
                        countGrandTotalPajakTerSisaKontrak = 25
                    } else if (Number(125000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(157000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 26 / 100
                        countGrandTotalPajakTerSisaKontrak = 26
                    } else if (Number(157000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(206000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 27 / 100
                        countGrandTotalPajakTerSisaKontrak = 27
                    } else if (Number(206000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(337000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 28 / 100
                        countGrandTotalPajakTerSisaKontrak = 28
                    } else if (Number(337000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(454000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 29 / 100
                        countGrandTotalPajakTerSisaKontrak = 29
                    } else if (Number(454000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(550000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 30 / 100
                        countGrandTotalPajakTerSisaKontrak = 30
                    } else if (Number(550000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(695000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 31 / 100
                        countGrandTotalPajakTerSisaKontrak = 31
                    } else if (Number(695000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(910000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 32 / 100
                        countGrandTotalPajakTerSisaKontrak = 32
                    } else if (Number(910000001) <= pajak_ter_sisa_kontrak && pajak_ter_sisa_kontrak <= Number(1400000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_sisa_kontrak) * 33 / 100
                        countGrandTotalPajakTerSisaKontrak = 33
                    } else if (pajak_ter_sisa_kontrak >= Number(1400000000)) {
                        // countGrandTotalPajakTerSisaKontrak = Number(pajak_ter_bulanan) * 34 / 100
                        countGrandTotalPajakTerSisaKontrak = 34
                    }


                    // const pajak = (Number(thp) + Number(kompensasi) + Number(rapel)) * getCalculete.tax_company / 100
                    const pajak = (Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(iuaran_jkk_company) + Number(iuaran_jkm_company) + Number(premiBPJSKES_contract)) * Number(countGrandTotalPajakTer) / 100
                    const pajak_contract = (Number(basic_salary_contract) + Number(tunjangan_posisi_contract) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(iuaran_jkk_company_contract) + Number(iuaran_jkm_company_contract)) * Number(countGrandTotalPajakTerSisaKontrak) / 100



                    const iuaran_jht_employee = Number(basic_salary) * getCalculete.bpjstk_jht_employee / 100
                    const iuaran_jp_employee = Number(basic_salary) > 10042300 ? 10042300 * getCalculete.bpjstk_jp_employee / 100 : Number(basic_salary) * getCalculete.bpjstk_jp_employee / 100
                    const total_iuran_bpstk = Number(iuaran_jht_employee) + Number(iuaran_jp_employee)
                    const premi_bpjskes_company = Number(basic_salary) > 12000000 ? 12000000 * getCalculete.premi_bpjskes_employee / 100 : Number(basic_salary) * getCalculete.premi_bpjskes_employee / 100
                    const tot_potongan_gaji = Number(iuaran_jht_employee) + Number(iuaran_jp_employee) + Number(premiBPJSKES)
                    // const startDate = getDetailRemuneration[a]?.dataValues?.start_date ? moment(getDetailRemuneration[a]?.dataValues?.start_date).format('YYYY, M, DD') : moment(getDetailRemuneration[a]?.dataValues?.employee_master.start_date).format('YYYY, M, DD')
                    // const endDate = getDetailRemuneration[a]?.dataValues?.end_date ? moment(getDetailRemuneration[a]?.dataValues?.end_date).format('YYYY, M, DD') : moment(getDetailRemuneration[a]?.dataValues?.employee_master.end_date).format('YYYY, M, DD')
                    // const durasi_kontrak = moment([endDate]).diff(moment([startDate]), 'months', true)
                    // const sisa_kontrak = startDate < moment(new Date()).format('YYYY, M, DD') ? moment([endDate]).diff(moment([moment(new Date()).format('YYYY, M, DD')]), 'months', true) : moment([endDate]).diff(moment([startDate]), 'months', true)
                    const startDate = getDetailRemuneration[a]?.dataValues?.start_date
                        ? moment(getDetailRemuneration[a]?.dataValues?.start_date)
                        : moment(getDetailRemuneration[a]?.dataValues?.employee_master.start_date);

                    const endDate = getDetailRemuneration[a]?.dataValues?.end_date
                        ? moment(getDetailRemuneration[a]?.dataValues?.end_date)
                        : moment(getDetailRemuneration[a]?.dataValues?.employee_master.end_date);
                    const durasi_kontrak = endDate.diff(startDate, 'months', true);
                    const today = moment();
                    const sisa_kontrak = today.isBefore(startDate)
                        ? endDate.diff(startDate, 'months', true)
                        : endDate.diff(today, 'months', true);

                    // const thp = Number(getDetailRemuneration[a]?.dataValues?.salary) || Number(getDetailRemuneration[a]?.dataValues?.employee_master.salary)
                    // formula net_salary dab total_tani sesuai format khusus dan normal
                    let net_salary
                    let total_tani
                    let net_salary_contact
                    let total_tani_contact
                    let totals_tani_mount = 0
                    if (data?.Access_user?.remuneration === "normal") {
                        console.log('normal');
                        // khusus bulanan
                        net_salary = Number(basic_salary) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) - (Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain)) - Number(tot_potongan_gaji_contract)
                        total_tani = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(total_iuran) + Number(premiBPJSKES) + Number(pajak) - (Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain))
                        sum_budget_this_month += total_tani
                        // khusus kontrak
                        net_salary_contact = (Number(basic_salary) + Number(kompensasi) + Number(thr)) - Number(tot_potongan_gaji_contract)
                        total_tani_contact = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(total_iuran_contract) + Number(premiBPJSKES_contract) + Number(pajak_contract) - (Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain)) * Number(sisa_kontrak)
                        totals_tani_mount += total_tani
                    } else {
                        console.log('khusus');
                        // normal bulanan
                        net_salary = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) - Number(tot_potongan_gaji_contract)
                        // total_tani = Number(basic_salary) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(total_iuran) + Number(premiBPJSKES) + Number(pajak) - Number(potongan_absen)
                        // total_tani = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(total_iuran) + Number(premiBPJSKES) + Number(pajak) + Number(iuaran_jht_employee) + Number(iuaran_jp_employee) - Number(potongan_absen)
                        total_tani = Number(basic_salary) + Number(tunjangan_posisi) + Number(kompensasi) + Number(bonus) + Number(lembur) + Number(thr) + Number(rapel) + Number(lainlain) + Number(total_iuran) + Number(premiBPJSKES) + Number(pajak) - (Number(kriling) + Number(potongan_absen) + Number(deduction_lainlain))
                        sum_budget_this_month += total_tani
                        // normal kontrak putriiii
                        net_salary_contact = (Number(basic_salary) + Number(kompensasi) + Number(thr)) - Number(tot_potongan_gaji_contract)
                        total_tani_contact = (Number(basic_salary) + Number(kompensasi) + Number(thr) + Number(total_iuran_contract) + Number(premiBPJSKES_contract) + Number(pajak_contract)) * Number(sisa_kontrak)
                        totals_tani_mount += total_tani


                    }
                    sum_budget_count_contract += total_tani_contact
                    const subTotal = Number(total_tani_contact) + Number(sisa_kontrak)


                    // row to sheet remuneration perbulan
                    // valColumn.push([a + 1, getDetailRemuneration[a]?.dataValues?.employee_master.employee_data.name, getDetailRemuneration[a]?.dataValues?.employee_type, getDetailRemuneration[a]?.dataValues?.start_date ? moment(getDetailRemuneration[a]?.dataValues?.start_date).format('DD MMM YYYY') : moment(getDetailRemuneration[a]?.dataValues?.employee_master.start_date).format('DD MMM YYYY'), getDetailRemuneration[a]?.dataValues?.end_date ? moment(getDetailRemuneration[a]?.dataValues?.end_date).format('DD MMM YYYY') : moment(getDetailRemuneration[a]?.dataValues?.employee_master.end_date).format('DD MMM YYYY'), thp, Math.round(sisa_kontrak), basic_salary.toString(), tunjangan_posisi.toString(), kompensasi.toString(), thr.toString(), lembur.toString(), rapel.toString(), bonus.toString(), lainlain.toString(), iuaran_jkk_company.toString(), iuaran_jkm_company.toString(), iuaran_jht_company.toString(), iuaran_jp_company.toString(), total_iuran.toString(), premiBPJSKES.toString(), `${countGrandTotalPajakTer}%`, pajak.toString(), kriling.toString(), potongan_absen.toString(), deduction_lainlain.toString(), iuaran_jht_employee.toString(), iuaran_jp_employee.toString(), premi_bpjskes_company.toString(), tot_potongan_gaji.toString(), net_salary.toString(), total_tani.toString()])
                    valColumn.push([
                        a + 1,
                        getDetailRemuneration[a]?.dataValues?.employee_master?.employee_data?.name || '',
                        getDetailRemuneration[a]?.dataValues?.employee_type || '',
                        moment(getDetailRemuneration[a]?.dataValues?.start_date || getDetailRemuneration[a]?.dataValues?.employee_master?.start_date).format('DD MMM YYYY'),
                        moment(getDetailRemuneration[a]?.dataValues?.end_date || getDetailRemuneration[a]?.dataValues?.employee_master?.end_date).format('DD MMM YYYY'),
                        `${thp || 0}`,
                        Math.round(sisa_kontrak) || 0,
                        `${basic_salary || 0}`,
                        `${tunjangan_posisi || 0}`,
                        `${kompensasi || 0}`,
                        `${thr || 0}`,
                        `${lembur || 0}`,
                        `${rapel || 0}`,
                        `${bonus || 0}`,
                        `${lainlain || 0}`,
                        `${iuaran_jkk_company || 0}`,
                        `${iuaran_jkm_company || 0}`,
                        `${iuaran_jht_company || 0}`,
                        `${iuaran_jp_company || 0}`,
                        `${total_iuran || 0}`,  // **Tambahkan kutip di sini**
                        `${premiBPJSKES || 0}`,
                        `${countGrandTotalPajakTer || 0}%`,
                        `${pajak || 0}`,
                        `${kriling || 0}`,
                        `${potongan_absen || 0}`,
                        `${deduction_lainlain || 0}`,
                        `${iuaran_jht_employee || 0}`,
                        `${iuaran_jp_employee || 0}`,
                        `${premi_bpjskes_company || 0}`,
                        `${tot_potongan_gaji_contract || 0}`,
                        `${net_salary || 0}`,
                        `${total_tani || 0}`
                    ]);


                    // row to sheet remuneration sisa kontrak
                    // dataSheet2.push([a + 1, getDetailRemuneration[a]?.dataValues?.employee_master.employee_data.name, getDetailRemuneration[a]?.dataValues?.employee_type, getDetailRemuneration[a]?.dataValues?.start_date ? moment(getDetailRemuneration[a]?.dataValues?.start_date).format(DD MMM YYYY) : moment(getDetailRemuneration[a]?.dataValues?.employee_master.start_date).format(DD MMM YYYY), getDetailRemuneration[a]?.dataValues?.end_date ? moment(getDetailRemuneration[a]?.dataValues?.end_date).format(DD MMM YYYY) : moment(getDetailRemuneration[a]?.dataValues?.employee_master.end_date).format(DD MMM YYYY), Math.round(durasi_kontrak), thp, Math.round(sisa_kontrak), basic_salary_contract.toString(), tunjangan_posisi_contract.toString(), kompensasi.toString(), thr.toString(), lembur.toString(), rapel.toString(), bonus.toString(), lainlain.toString(), iuaran_jkk_company_contract.toString(), iuaran_jkm_company_contract.toString(), iuaran_jht_company_contract.toString(), iuaran_jp_company_contract.toString(), total_iuran_contract.toString(), premiBPJSKES_contract.toString(), `${countGrandTotalPajakTerSisaKontrak}%`, pajak_contract.toString(), kriling.toString(), potongan_absen.toString(), deduction_lainlain.toString(), iuaran_jht_employee_contract.toString(), iuaran_jp_employee_contract.toString(), total_iuran_bpstk_contract.toString(), premi_bpjskes_company_contract.toString(), tot_potongan_gaji_contract.toString(), net_salary_contact.toString(), total_tani_contact.toString(), totals_tani_mount.toString(), subTotal.toString()])
                    dataSheet2.push([
                        a + 1,
                        getDetailRemuneration[a]?.dataValues?.employee_master?.employee_data?.name || '',
                        getDetailRemuneration[a]?.dataValues?.employee_type || '',
                        moment(getDetailRemuneration[a]?.dataValues?.start_date || getDetailRemuneration[a]?.dataValues?.employee_master?.start_date).format('DD MMM YYYY'),
                        moment(getDetailRemuneration[a]?.dataValues?.end_date || getDetailRemuneration[a]?.dataValues?.employee_master?.end_date).format('DD MMM YYYY'),
                        Math.round(durasi_kontrak) || 0,
                        `${thp || 0}`,
                        Math.round(sisa_kontrak) || 0,
                        `${basic_salary_contract || 0}`,
                        `${tunjangan_posisi_contract || 0}`,
                        `${kompensasi || 0}`,
                        `${thr || 0}`,
                        `${lembur || 0}`,
                        `${rapel || 0}`,
                        `${bonus || 0}`,
                        `${lainlain || 0}`,
                        `${iuaran_jkk_company_contract || 0}`,
                        `${iuaran_jkm_company_contract || 0}`,
                        `${iuaran_jht_company_contract || 0}`,
                        `${iuaran_jp_company_contract || 0}`,
                        `${total_iuran_contract || 0}`,
                        `${premiBPJSKES_contract || 0}`,
                        `${countGrandTotalPajakTerSisaKontrak || 0}%`,
                        `${pajak_contract || 0}`,
                        `${kriling || 0}`,
                        `${potongan_absen || 0}`,
                        `${deduction_lainlain || 0}`,
                        `${iuaran_jht_employee_contract || 0}`,
                        `${iuaran_jp_employee_contract || 0}`,
                        `${total_iuran_bpstk_contract || 0}`,
                        `${premi_bpjskes_company_contract || 0}`,
                        `${tot_potongan_gaji_contract || 0}`,
                        `${net_salary_contact || 0}`,
                        `${total_tani_contact || 0}`,
                        `${totals_tani_mount || 0}`,
                        `${subTotal || 0}`
                    ]);

                }

                // // get name jobprovider
                const getJobProvider = await job_provider.findByPk(data.job_provider_id, {
                    attributes: ['name']
                })

                function abbreviateCompanyName(name) {
                    let words = name.replace(/\./g, ' ').trim().split(/\s+/); // Ganti titik dengan spasi sebelum split

                    console.log('Debugging - words array:', words); // ✅ Debugging

                    if (words.length < 2) return name.toLowerCase().replace(/\s+/g, ''); // Jika kurang dari 2 kata, cukup ubah huruf kecil tanpa spasi

                    let result = words[0].toLowerCase(); // "PT" tetap utuh
                    result += words[1].toLowerCase(); // Kata kedua tetap utuh (contoh: "prima")

                    if (words.length > 2) result += words[2][0].toLowerCase(); // Ambil huruf pertama dari kata ke-3 (contoh: "j" dari "JAYA")
                    if (words.length > 3) result += words[3][0].toLowerCase(); // Ambil huruf pertama dari kata ke-4 (contoh: "s" dari "SANUGRAH")

                    console.log('Debugging - result:', result); // ✅ Debugging hasil

                    return result;
                }

                // // ✅ **Test Case**
                // const test1 = 'PT.PRIMA QUALITA PRATAMA';
                // console.log(test1, 'old');
                // console.log(abbreviateCompanyName(test1), 'new1'); // ✅ Harusnya "ptprimaqp"

                // const test2 = 'PRIMA JAYA ANUGRAH';
                // console.log(test2, 'old');
                // console.log(abbreviateCompanyName(test2), 'new2'); // ✅ Harusnya "primaja"

                // const test3 = 'PT.PRIMA JAYA SANUGRAH';
                // console.log(test3, 'old');
                // console.log(abbreviateCompanyName(test3), 'new3'); // ✅ Harusnya "ptprimajs"

                // const nameProvider = `${getJobProvider.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYMMDD')}`.toLowerCase();
                const nameProvider = `${abbreviateCompanyName(getJobProvider.name)}${moment(new Date()).format('MMss')}`


                // Membuat lembar kerja Excel dari data
                const worksheet = XLSX.utils.aoa_to_sheet(valColumn);
                const workshee2 = XLSX.utils.aoa_to_sheet(dataSheet2);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, `Perbulan(${data?.Access_user?.remuneration})`);
                XLSX.utils.book_append_sheet(workbook, workshee2, `Sisa Kontrak(${data?.Access_user?.remuneration})`);

                // Menghasilkan file Excel
                const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

                // checkData
                const getBatch = await remuneration_batch.findOne({
                    where: {
                        id: data.batch_remuneration_id,
                        job_provider_id: data.job_provider_id
                    }
                })

                if (!getBatch) {
                    return resolve({ error: true, result: { message: 'batch tidak ditemukan' } })
                }


                // hapus file lama
                if (getBatch?.files) {
                    fs.unlink(getBatch.files?.split(configEnv.base_url)[1], (err) => {
                        if (err) {
                            console.log('Error saat menghapus file:', err);
                        }
                        console.log('hapus file success dan update success');
                    });
                }


                // create file
                const zipFilePath = path.join(__dirname, '../../public/simulation_remuneration', `${nameProvider}.xlsx`);



                fs.writeFileSync(zipFilePath, excelBuffer);


                //   update url files 
                const updateURL = await getBatch.update({
                    files: `${configEnv.base_url}public/simulation_remuneration/${nameProvider}.xlsx`
                })

                const payloadSendReneration = {
                    id: nanoid(),
                    job_provider_id: data?.job_provider_id,
                    batch_remuneration_id: data.batch_remuneration_id,
                    budget_this_month: sum_budget_this_month || 0,
                    budget_count_contract: sum_budget_count_contract || 0,
                }
                const checkRemunerationSimulation = await remuneration_simulation.findOne({
                    where: {
                        job_provider_id: data?.job_provider_id,
                        batch_remuneration_id: data?.batch_remuneration_id,
                    }
                })

                // ckeck jika sudah ada makan update
                if (checkRemunerationSimulation) {
                    // update
                    await checkRemunerationSimulation.update({
                        budget_this_month: sum_budget_this_month || 0,
                        budget_count_contract: sum_budget_count_contract || 0,
                    })
                } else {
                    // create new row
                    await remuneration_simulation.create(payloadSendReneration)
                }
                if (!updateURL) {
                    return resolve({ error: true, result: { message: 'gagal generate file' } })
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static downloadSumulationRemuneration(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get url 
                const getPath = await remuneration_batch.findOne({
                    where: {
                        id: data?.batch_remuneration_id,
                        job_provider_id: data?.job_provider_id
                    }
                })

                if (!getPath) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const url = getPath.files
                const fileName = url.substring(url.lastIndexOf('/') + 1);
                const zipFilePath = path.resolve(__dirname, '../../public/simulation_remuneration', fileName.trim());
                resolve({ error: null, result: zipFilePath })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }


}

module.exports = remunerationHelper