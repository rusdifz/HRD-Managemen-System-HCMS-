const { sequelize, employee, users, document_job_seeker, job_provider, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, apply_job_score, pretest_modul_detail, master_category, document_tracking, remuneration_detail } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const XLSX = require('xlsx');
const fs = require('fs');
const axios = require('axios').default;
const path = require('path')
const archiver = require('archiver');
const configEnv = process.env
require('dotenv').config()


class employeeHelper {

    static getListEmploye(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const page = data.paginate;
                const perPage = 10;

                const whereClause = {
                    job_provider_id: data.job_provider_id,
                    is_active: 'active'
                }

                if (data.params.employee_status && data.params.employee_status !== "semua") {
                    whereClause.employee_type = data.params.employee_status
                }

                const getEmployee = await employee.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: users, as: 'employee_data',
                            include: [
                                {
                                    model: document_job_seeker, as: 'data_document',
                                    attributes: ['photo']
                                }
                            ],
                            attributes: ['name'],
                            order: [['createdAt', 'desc']],
                        },
                    ],
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'selection_type'],

                })
                if (!getEmployee) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }

                let dataAll = []

                let countNoneStatus = 0
                let countSentStatus = 0
                let countEmplyeeSignedStatus = 0
                let countFullSignedStatus = 0
                for (let i = 0; i < getEmployee.length; i++) {

                    const objEmployee = {
                        employee_id: getEmployee[i]?.dataValues?.id || null,
                        employee_name: getEmployee[i]?.dataValues?.employee_data?.name || null,
                        employee_type: getEmployee[i]?.dataValues?.employee_type || null,
                        selection_type: getEmployee[i]?.dataValues?.selection_type || null
                    }

                    if (getEmployee[i]?.dataValues?.employee_data?.data_document) {
                        const documentEmployee = getEmployee[i]?.dataValues?.employee_data?.data_document
                        documentEmployee.forEach(valDocument => {
                            objEmployee.photo = valDocument.photo
                        });
                    }

                    // get last tracking document
                    const trackingDocument = await document_tracking.findOne({
                        where: {
                            job_provider_id: data.job_provider_id,
                            employee_id: getEmployee[i]?.dataValues?.id,
                        },
                        order: [['createdAt', 'desc']],
                        attributes: ['batch_remuneration_id', 'status']
                    })

                    objEmployee.request_type = 'none'
                    if (trackingDocument) {

                        const getTypeRequest = await remuneration_detail.findOne({
                            where: {
                                employee_id: getEmployee[i]?.dataValues?.id,
                                batch_remuneration_id: trackingDocument.batch_remuneration_id
                            },
                            attributes: ['request_type']
                        })

                        objEmployee.request_type = getTypeRequest?.request_type ? getTypeRequest?.request_type : null

                        objEmployee.tracking_document = trackingDocument.status || null

                        if (trackingDocument.status === 'sent') {
                            countSentStatus += 1
                        } else if (trackingDocument.status === 'employee signed') {
                            countEmplyeeSignedStatus += 1
                        } else if (trackingDocument.status === 'full signed') {
                            countFullSignedStatus += 1
                        } else {
                            countNoneStatus += 1
                        }
                    } else {
                        objEmployee.tracking_document = 'none'
                    }
                    dataAll.push(objEmployee)
                }


                // count all data
                const countAllRows = await employee.findAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_active: 'active'
                    }
                })


                const count = countAllRows?.length / perPage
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
                            count_employee: countAllRows?.length,
                            count_none_status: countNoneStatus,
                            count_sent_status: countSentStatus,
                            count_employee_signed_status: countEmplyeeSignedStatus,
                            count_full_signed_status: countFullSignedStatus,
                            employee_list: dataAll
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getDetailEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getDetail = await employee.findOne({
                    where: {
                        id: data?.employee_id,
                        job_provider_id: data?.job_provider_id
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
                        {
                            model: users, as: 'employee_data',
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
                            attributes: ['name', 'email'],
                        }
                    ],
                    // attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'selection_type'],
                })

                if (!getDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }


                // get score selection
                const getScore = await apply_job_score.findAll({
                    where: {
                        job_post_id: getDetail?.job_post_id,
                        job_seeker_id: getDetail?.job_seeker_id
                    },
                    order: [['createdAt', 'desc']]
                })


                if (!getScore) {
                    return resolve({ error: true, result: { message: 'Error list score' } })
                }

                let dataAll = {
                    ...getDetail.dataValues,
                    score: [],
                    document_tracking: []
                }
                for (let a = 0; a < getScore.length; a++) {
                    const element = getScore[a];

                    // get detail modul name
                    const getModulName = await pretest_modul_detail.findOne({
                        where: {
                            id: getScore[a]?.pretest_modul_detail_id
                        },
                        include: [
                            {
                                model: master_category, as: 'data_category_modul',
                                attributes: ['category_name'],
                                order: [['category_name', 'asc']]
                            }
                        ],
                    })
                    const objData = {
                        job_post_id: getDetail?.job_post_id,
                        pretest_modul_detail_id: getModulName.id,
                        modul_type: getModulName.type,
                        modul_category: getModulName.data_category_modul.category_name,
                        logo: getModulName?.logo,
                        score: getScore[a]?.score
                    }
                    dataAll.score.push(objData)
                    // console.log(objData);
                }

                // get tracking document
                const getDocumentTracking = await document_tracking.findAll({
                    where: {
                        employee_id: data?.employee_id,
                        job_provider_id: data?.job_provider_id
                    },
                    order: [['createdAt', 'asc']]
                })
                if (!getDocumentTracking) {
                    return resolve({ error: true, result: { message: 'Error list document tracking' } })
                }
                let priodeRemuneration = []
                getDocumentTracking.forEach(valTrackingDocument => {
                    priodeRemuneration.push(valTrackingDocument?.batch_remuneration_id)
                });

                // Menghapus nilai duplikat dari array spv_id
                const uniqueSpvIds = [...new Set(priodeRemuneration)];

                // mapping by period
                if (uniqueSpvIds && uniqueSpvIds.length > 0) {
                    for (let b = 0; b < uniqueSpvIds.length; b++) {
                        let objTracking = {
                            period: b + 1,
                            files: []
                        }

                        // Filter data berdasarkan batch_remuneration_id
                        const filteredData = getDocumentTracking.filter(valFilte => {
                            return valFilte.batch_remuneration_id === uniqueSpvIds[b];
                        });

                        // Loop melalui hasil filter
                        for (const valFilte of filteredData) {
                            // get request type 
                            const getRequestType = await remuneration_detail.findOne({
                                where: {
                                    batch_remuneration_id: uniqueSpvIds[b],
                                    employee_id: data?.employee_id,
                                },
                                attributes: ['request_type']
                            });

                            const objFiles = {
                                request_type: getRequestType?.request_type,
                                file: valFilte.file,
                                status: valFilte.status,
                                create_at: moment(valFilte.createdAt).format('YYYY-MM-DD')
                            };

                            objTracking.files.push(objFiles);
                        }

                        dataAll.document_tracking.push(objTracking)
                    }
                }
                // const filtetByPeriod= 
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static adminGetDetailEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getDetail = await employee.findOne({
                    where: {
                        id: data?.employee_id,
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
                        {
                            model: users, as: 'employee_data',
                            include: [
                                {
                                    model: job_seeker, as: 'data_job_seeker',
                                    attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation', 'gender', 'bootcamp']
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
                            attributes: ['name', 'email', 'photo'],
                        }
                    ],
                    // attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'selection_type'],
                })

                if (!getDetail) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }


                // get score selection
                const getScore = await apply_job_score.findAll({
                    where: {
                        job_post_id: getDetail?.job_post_id,
                        job_seeker_id: getDetail?.job_seeker_id
                    },
                    order: [['createdAt', 'desc']]
                })


                if (!getScore) {
                    return resolve({ error: true, result: { message: 'Error list score' } })
                }

                let dataAll = {
                    ...getDetail.dataValues,
                    score: [],
                    document_tracking: []
                }
                for (let a = 0; a < getScore.length; a++) {
                    const element = getScore[a];

                    // get detail modul name
                    const getModulName = await pretest_modul_detail.findOne({
                        where: {
                            id: getScore[a]?.pretest_modul_detail_id
                        },
                        include: [
                            {
                                model: master_category, as: 'data_category_modul',
                                attributes: ['category_name'],
                                order: [['category_name', 'asc']]
                            }
                        ],
                    })
                    const objData = {
                        job_post_id: getDetail?.job_post_id,
                        pretest_modul_detail_id: getModulName.id,
                        modul_type: getModulName.type,
                        modul_category: getModulName.data_category_modul.category_name,
                        logo: getModulName?.logo,
                        score: getScore[a]?.score
                    }
                    dataAll.score.push(objData)
                    // console.log(objData);
                }
                // get tracking document
                const getDocumentTracking = await document_tracking.findAll({
                    where: {
                        employee_id: data?.employee_id,
                    },
                    order: [['createdAt', 'asc']]
                })
                if (!getDocumentTracking) {
                    return resolve({ error: true, result: { message: 'Error list document tracking' } })
                }
                let priodeRemuneration = []
                getDocumentTracking.forEach(valTrackingDocument => {
                    priodeRemuneration.push(valTrackingDocument?.batch_remuneration_id)
                });

                // Menghapus nilai duplikat dari array spv_id
                const uniqueSpvIds = [...new Set(priodeRemuneration)];

                // mapping by period
                if (uniqueSpvIds && uniqueSpvIds.length > 0) {
                    for (let b = 0; b < uniqueSpvIds.length; b++) {
                        let objTracking = {
                            batch_remuneration_id: uniqueSpvIds[b],
                            period: b + 1,
                            files: []
                        }

                        // Filter data berdasarkan batch_remuneration_id
                        const filteredData = getDocumentTracking.filter(valFilte => {
                            return valFilte.batch_remuneration_id === uniqueSpvIds[b];
                        });

                        // Loop melalui hasil filter
                        for (const valFilte of filteredData) {
                            // get request type 
                            const getRequestType = await remuneration_detail.findOne({
                                where: {
                                    batch_remuneration_id: uniqueSpvIds[b],
                                    employee_id: data?.employee_id,
                                },
                                attributes: ['request_type']
                            });

                            const objFiles = {
                                id: valFilte?.id,
                                request_type: getRequestType?.request_type,
                                file: valFilte.file,
                                status: valFilte.status,
                                create_at: moment(valFilte.createdAt).format('YYYY-MM-DD')
                            };

                            objTracking.files.push(objFiles);
                        }

                        dataAll.document_tracking.push(objTracking)
                    }
                }
                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static downloadEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getEmployee = await employee.findAll({
                    where: {
                        is_active: "active",
                        job_provider_id: data.job_provider_id
                    },
                    include: [
                        {
                            model: users, as: 'employee_data',
                            include: [
                                {
                                    model: document_job_seeker, as: 'data_document',
                                    attributes: ['photo']
                                }
                            ],
                            attributes: ['name'],
                            order: [['createdAt', 'desc']],
                        },
                    ],
                    attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'selection_type'],

                })
                if (!getEmployee) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }

                var valColumn = [
                    ['name', 'employee type', 'salary', 'start date', 'end date', 'selection type'],
                ]
                getEmployee.forEach(element => {

                    valColumn.push([element?.employee_data?.name, element.employee_type, element.salary, moment(element.start_date).format('YYYY-MM-DD'), moment(element.end_date).format('YYYY-MM-DD'), element.selection_type])
                });

                // Membuat lembar kerja Excel dari data
                const worksheet = XLSX.utils.aoa_to_sheet(valColumn);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

                // Menghasilkan file Excel
                const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

                // Mengirimkannya sebagai respons HTTP
                const dataFile = {
                    setHeader: ` 'Content-Disposition', 'attachment; filename=myExcelFile.xlsx'`,
                    type: `'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'`,
                }
                const buffer = excelBuffer
                resolve({ error: null, result: buffer })
            } catch (error) {
                reject(error)
            }
        })
    }

    static compressEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {


                // get list employee
                const getEmployee = await employee.findAll({
                    where: {
                        job_provider_id: data?.job_provider_id,
                        is_active: 'active'
                    },
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['id', 'name']
                        }
                    ],
                    attributes: ['id']
                })

                const getJobProvider = await job_provider.findByPk(data.job_provider_id, {
                    attributes: ['name']
                })



                const nameProvider = `${getJobProvider.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYYYMMDDhhmm')}`.toLowerCase();
                if (getEmployee && getEmployee.length > 0) {

                    const archive = archiver('zip', { zlib: { level: 9 } });
                    const zipFilePath = path.join(__dirname, '../../public/zip', `${nameProvider}.zip`);

                    const output = fs.createWriteStream(zipFilePath);

                    // Event listener untuk menangani kesalahan saat menulis ke file zip
                    output.on('error', err => {
                        // throw err;
                        return resolve({ error: true, result: { message: err } })
                    });

                    // // Mulai membuat file zip
                    archive.pipe(output);
                    for (let a = 0; a < getEmployee.length; a++) {

                        // get tracking document
                        const getDocumentTracking = await document_tracking.findOne({
                            where: {
                                job_provider_id: data?.job_provider_id,
                                employee_id: getEmployee[a]?.dataValues?.id
                            },
                            order: [['createdAt', 'desc']],
                            attributes: ['batch_remuneration_id', 'file']
                        })
                        if (getDocumentTracking) {
                            // get rrequest type 
                            const getRequestType = await remuneration_detail.findOne({
                                where: {
                                    batch_remuneration_id: getDocumentTracking?.batch_remuneration_id,
                                    employee_id: getEmployee[a]?.dataValues?.id
                                },
                                attributes: ['request_type']
                            })

                            if (getRequestType) {
                                const fileName = `${getEmployee[a]?.dataValues?.employee_data.name}_${getRequestType?.request_type.split(' ').join('_').toLowerCase()}.pdf`
                                const downloadFiles = await axios({
                                    method: 'GET',
                                    url: getDocumentTracking?.file,
                                    responseType: 'stream'
                                })

                                if (!downloadFiles || !downloadFiles.data) {
                                    throw new Error('Failed to download file');
                                }
                                // const filename = val.curriculum_vitae.substring(val.curriculum_vitae.lastIndexOf('/') + 1);
                                const filename = fileName;
                                archive.append(downloadFiles.data, { name: filename });
                            }
                        }

                    }

                    await archive.finalize();

                    // Cek apakah file ada  
                    fs.access(zipFilePath, fs.constants.F_OK, (err) => {
                        if (err) {
                            reject(new Error('File not found'));
                        } else {
                            resolve({ error: null, result: zipFilePath });
                        }
                    });

                } else {
                    resolve({ error: true, result: { message: "Belum Ada Karyawan Yang Terdaftar" } })
                }

            } catch (error) {
                reject(error)
            }
        })
    }

    static downloadDataEmployeeZip(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const whereClause = {
                    is_active: 'active'
                }

                if (data?.queries?.job_provider_id) {
                    whereClause.job_provider_id = data?.queries?.job_provider_id
                }

                // get list employee
                const getEmployee = await employee.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['id', 'name']
                        }
                    ],
                    attributes: ['id']
                })

                const getJobProvider = await job_provider.findByPk(data.job_provider_id, {
                    attributes: ['name']
                })



                const nameProvider = `${moment(new Date()).format('YYYYMMDDhhmm')}`.toLowerCase();
                if (getEmployee && getEmployee.length > 0) {

                    const archive = archiver('zip', { zlib: { level: 9 } });
                    const zipFilePath = path.join(__dirname, '../../public/zip', `${nameProvider}.zip`);

                    const output = fs.createWriteStream(zipFilePath);

                    // Event listener untuk menangani kesalahan saat menulis ke file zip
                    output.on('error', err => {
                        // throw err;
                        return resolve({ error: true, result: { message: err } })
                    });

                    // // Mulai membuat file zip
                    archive.pipe(output);
                    for (let a = 0; a < getEmployee.length; a++) {

                        const whereClauseTracking = {
                            employee_id: getEmployee[a]?.dataValues?.id
                        }

                        if (data?.queries?.job_provider_id) {
                            whereClauseTracking.job_provider_id = data?.queries?.job_provider_id
                        }
                        // get tracking document
                        const getDocumentTracking = await document_tracking.findOne({
                            where: whereClauseTracking,
                            order: [['createdAt', 'desc']],
                            attributes: ['batch_remuneration_id', 'file']
                        })
                        if (getDocumentTracking) {
                            // get rrequest type 
                            const getRequestType = await remuneration_detail.findOne({
                                where: {
                                    batch_remuneration_id: getDocumentTracking?.batch_remuneration_id,
                                    employee_id: getEmployee[a]?.dataValues?.id
                                },
                                attributes: ['request_type']
                            })

                            if (getRequestType) {
                                const fileName = `${getEmployee[a]?.dataValues?.employee_data.name}_${getRequestType?.request_type.split(' ').join('_').toLowerCase()}.pdf`
                                const downloadFiles = await axios({
                                    method: 'GET',
                                    url: getDocumentTracking?.file,
                                    responseType: 'stream'
                                })

                                if (!downloadFiles || !downloadFiles.data) {
                                    throw new Error('Failed to download file');
                                }
                                // const filename = val.curriculum_vitae.substring(val.curriculum_vitae.lastIndexOf('/') + 1);
                                const filename = fileName;
                                archive.append(downloadFiles.data, { name: filename });
                            }
                        }

                    }

                    await archive.finalize();

                    // Cek apakah file ada  
                    fs.access(zipFilePath, fs.constants.F_OK, (err) => {
                        if (err) {
                            reject(new Error('File not found'));
                        } else {
                            resolve({ error: null, result: zipFilePath });
                        }
                    });

                } else {
                    resolve({ error: true, result: { message: "Belum Ada Karyawan Yang Terdaftar" } })
                }

            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static downloadDocumentById(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get tracking document
                const getDocumentTracking = await document_tracking.findOne({
                    where: {
                        job_provider_id: data?.job_provider_id,
                        employee_id: data?.employee_id
                    },
                    order: [['createdAt', 'desc']],
                    attributes: ['batch_remuneration_id', 'file']
                })

                if (getDocumentTracking) {
                    // get list employee
                    const getEmployee = await employee.findOne({
                        where: {
                            id: data?.employee_id,
                            job_provider_id: data?.job_provider_id,

                        },
                        include: [
                            {
                                model: users, as: 'employee_data',
                                attributes: ['id', 'name']
                            }
                        ],
                        attributes: ['id']
                    })


                    const downloadFiles = await axios({
                        method: 'GET',
                        url: getDocumentTracking?.file,
                        responseType: 'stream'
                    })


                    resolve({ error: null, result: downloadFiles })
                }
                // console.log('dada');
            } catch (error) {
                reject(error)
            }
        })
    }

    static getEmployeeFile(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getAttachment = await document_job_seeker.findAll({
                    where: {
                        job_seeker_id: data?.job_seeker_id
                    }
                })

                if (!getAttachment) return resolve({ error: true, result: { message: 'id in valid' } })

                let allData
                if (getAttachment && getAttachment.length > 0) {
                    getAttachment.forEach(valFiles => {
                        allData = {
                            id: valFiles?.id,
                            curriculum_vitae: {
                                type_attachment: "curriculum_vitae",
                                path: valFiles.curriculum_vitae,
                            },
                            photo: {
                                type_attachment: "photo",
                                path: valFiles.photo,
                            },
                            ktp: {
                                type_attachment: "ktp",
                                path: valFiles.ktp,
                            },
                            kk: {
                                type_attachment: "kk",
                                path: valFiles.kk,
                            },
                            npwp: {
                                type_attachment: "npwp",
                                path: valFiles.npwp,
                            },
                            bpjs: {
                                type_attachment: "bpjs",
                                path: valFiles.bpjs,
                            },
                        }
                    });
                } else {
                    allData = {
                        id: null,
                        curriculum_vitae: {
                            type_attachment: "curriculum_vitae",
                            path: null,
                        },
                        photo: {
                            type_attachment: "photo",
                            path: null,
                        },
                        ktp: {
                            type_attachment: "ktp",
                            path: null,
                        },
                        kk: {
                            type_attachment: "kk",
                            path: null,
                        },
                        npwp: {
                            type_attachment: "npwp",
                            path: null,
                        },
                        bpjs: {
                            type_attachment: "bpjs",
                            path: null,
                        },
                    }
                }
                resolve({ error: null, result: { message: 'success', data: allData } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static reUploadEmployeeFile(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // check user
                const checkUser = await users.findByPk(data?.job_seeker_id)
                if (!checkUser) return resolve({ error: true, result: { message: 'id tidak valid' } })

                const type_attachment = data?.type_attachment
                const getAttachment = await document_job_seeker.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id
                    },

                })

                if (getAttachment) {
                    // hapus file lama
                    if (getAttachment[type_attachment]) {
                        console.log(getAttachment?.[type_attachment]);
                        fs.unlink(getAttachment?.[type_attachment]?.split(configEnv.base_url)[1], (err) => {
                            if (err) {
                                console.log(err, 'hapus file');
                                // return resolve({ error: true, result: { message: err } })

                            }
                            console.log('hapus file success dan update success');
                        });
                    }

                    const payloadSend = {
                        [type_attachment]: data.files.file_attachment ? configEnv.base_url + data.files.file_attachment[0].path : null
                    }
                    // update document
                    await getAttachment.update(payloadSend)


                } else {
                    const payloadSendSave = {
                        id: nanoid(),
                        job_seeker_id: data?.job_seeker_id,
                        [type_attachment]: data.files.file_attachment ? configEnv.base_url + data.files.file_attachment[0].path : null
                    }
                    // create new 
                    await document_job_seeker.create(payloadSendSave)
                }

                // update photo in user
                if (type_attachment == 'photo') {
                    if (checkUser?.photo) {
                        fs.unlink(checkUser.photo?.split(configEnv.base_url)[1], (err) => {
                            if (err) {
                                return resolve({ error: true, result: { message: err } })

                            }
                            console.log('hapus file success dan update success');
                        });
                    }
                    await checkUser.update({ photo: data?.files?.file_attachment ? configEnv.base_url + data.files.file_attachment[0].path : null })
                }
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static downloadEmployeeFile(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const type_attachment = data?.type_attachment
                const getAttachment = await document_job_seeker.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id
                    },

                })

                if (!getAttachment) return resolve({ error: true, result: { message: 'id tidak valid' } })

                if (!getAttachment[type_attachment]) return resolve({ error: true, result: { message: 'type file yang dipilih tidak tersedia' } })

                const downloadFiles = await axios({
                    method: 'GET',
                    url: getAttachment?.[type_attachment],
                    responseType: 'stream'
                })


                resolve({ error: null, result: { buffer: downloadFiles, content_type: downloadFiles?.headers['content-type'] } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getEmployeeBiodata(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getDetail = await users.findOne({
                    where: {
                        id: data?.job_seeker_id
                    },
                    include: [
                        {
                            model: job_seeker, as: 'data_job_seeker',
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'gender', 'work_position', 'salary_exspectation', 'bootcamp']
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
                    attributes: ['name', 'email'],
                })

                if (!getDetail) return resolve({ error: true, result: { message: 'data tidak ditemukan' } })


                let dataAll = {
                    ...getDetail.dataValues,
                    employee_data: null
                }
                // check apakah karyawan 
                const checkEmployee = await employee.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id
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
                    ],
                })


                if (checkEmployee) {
                    // get score selection
                    const getScore = await apply_job_score.findAll({
                        where: {
                            job_post_id: checkEmployee?.job_post_id,
                            job_seeker_id: data?.job_seeker_id
                        },
                        order: [['createdAt', 'desc']]
                    })


                    if (!getScore) {
                        return resolve({ error: true, result: { message: 'Error list score' } })
                    }

                    let dataEmployee = {
                        // ...checkEmployee.dataValues,
                        registration_number_employees: checkEmployee?.registration_number_employees || null,
                        job_provider_id: checkEmployee?.job_provider_id || null,
                        job_seeker_id: checkEmployee?.job_seeker_id || null,
                        job_level_name: checkEmployee?.job_level?.job_level_name || null,
                        job_specialist_name: checkEmployee?.job_specialist?.job_specialist_name || null,
                        employee_type: checkEmployee?.employee_type || null,
                        salary: checkEmployee?.salary || null,
                        start_date: moment(checkEmployee?.start_date).format('YYYY-MM-DD') || null,
                        end_date: moment(checkEmployee?.end_date).format('YYYY-MM-DD') || null,
                        ptkp_status: checkEmployee?.ptkp_status || null,
                        company_registration_number: checkEmployee?.company_registration_number || null,
                        score: [],
                    }

                    for (let a = 0; a < getScore.length; a++) {

                        // get detail modul name
                        const getModulName = await pretest_modul_detail.findOne({
                            where: {
                                id: getScore[a]?.pretest_modul_detail_id
                            },
                            include: [
                                {
                                    model: master_category, as: 'data_category_modul',
                                    attributes: ['category_name'],
                                    order: [['category_name', 'asc']]
                                }
                            ],
                        })
                        const objData = {
                            job_post_id: checkEmployee?.job_post_id,
                            pretest_modul_detail_id: getModulName.id,
                            modul_type: getModulName.type,
                            modul_category: getModulName.data_category_modul.category_name,
                            logo: getModulName?.logo,
                            score: getScore[a]?.score
                        }

                        dataEmployee.score.push(objData)
                        // console.log(objData);
                    }

                    dataAll.employee_data = dataEmployee
                }

                // resolve({ error: null, result: { message: 'success', data: getDetail } })
                resolve({ error: null, result: { message: 'success', data: dataAll } })

            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static updateEmployeeBiodata(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const chechData = await users.findOne({
                    where: {
                        id: data.job_seeker_id
                    }
                })
                if (!chechData) {
                    return resolve({ result: 'id tidak valid', error: true })
                }

                const payloadSend = {
                    name: data.body.fullname,
                    email: data.body.email,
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
                const updateJobSeeker = await job_seeker.update(payload, {
                    where: { user_id: data.job_seeker_id }
                })
                if (!updateJobSeeker) {
                    return resolve({ result: 'tambah data gagal', error: true })
                }

                // // add experience
                if (data?.body?.department && data?.body?.department.length > 0) {
                    // hapus data lama 
                    const deleteExperienceOld = await experience_job_seeker.destroy({
                        where: { job_seeker_id: data.job_seeker_id }
                    })

                    for (let i = 0; i < data?.body?.department?.length; i++) {

                        const saveExperience = await experience_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.job_seeker_id,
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
                    const deleteEducationOld = await education_job_seeker.destroy({
                        where: { job_seeker_id: data.job_seeker_id }
                    })
                    for (let i = 0; i < data?.body?.institute_name?.length; i++) {
                        console.log(data?.body?.institute_name[i]);
                        const saveEdication = await education_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.job_seeker_id,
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
                    const deleteCertificateOld = await certificate_job_seeker.destroy({
                        where: { job_seeker_id: data.job_seeker_id }
                    })
                    for (let i = 0; i < data?.body?.certificate_name?.length; i++) {
                        console.log(data?.body?.certificate_name[i]);
                        const saveEdication = await certificate_job_seeker.create({
                            id: nanoid(),
                            job_seeker_id: data.job_seeker_id,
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
                    const getDataDocument = await document_job_seeker.findOne({
                        where: {
                            job_seeker_id: data.job_seeker_id
                        }
                    })


                    if (data.files.curriculum_vitae) {
                        if (getDataDocument?.curriculum_vitae) {
                            fs.unlink(getDataDocument?.curriculum_vitae?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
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
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    const deleteDokumentOld = await getDataDocument.destroy()
                    const payloadDocument = {
                        id: nanoid(),
                        job_seeker_id: data.job_seeker_id,
                        curriculum_vitae: data.files.curriculum_vitae ? configEnv.base_url + data.files.curriculum_vitae?.[0].path : null,
                        photo: data.files.photo ? configEnv.base_url + data.files.photo?.[0].path : null,
                        ktp: data.files.ktp ? configEnv.base_url + data.files.ktp?.[0].path : null,
                        kk: data.files.kk ? configEnv.base_url + data.files.kk?.[0].path : null,
                        npwp: data.files.npwp ? configEnv.base_url + data.files.npwp?.[0].path : null,
                        bpjs: data.files.bpjs ? configEnv.base_url + data.files.bpjs?.[0].path : null,
                    }
                    const saveDocument = await document_job_seeker.create(payloadDocument)
                }


                // update employee data
                if (data?.body?.ptkp_status && data?.body?.company_registration_number) {

                    const checkdataEmployee = await employee.findOne({ where: { job_seeker_id: data.job_seeker_id } })

                    if (checkdataEmployee) {
                        await checkdataEmployee.update({
                            ptkp_status: data?.body?.ptkp_status,
                            company_registration_number: data?.body?.company_registration_number
                        })
                    }
                }
                resolve({
                    result: {
                        message: 'success',
                    },
                    error: null
                })
                resolve({ result: 'success', error: null })

            } catch (error) {
                reject(error)
            }
        })
    }

    static masterEmployee(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const whereClause = {
                    job_provider_id: data.decoded?.providerId,
                    is_active: 'active'
                }


                const getEmployee = await employee.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['name'],
                            order: [['createdAt', 'desc']],
                        },
                    ],
                    attributes: ['id', 'employee_type', 'salary', 'start_date', 'end_date', 'selection_type'],

                })
                if (!getEmployee) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }



                let dataAll = []

                for (let i = 0; i < getEmployee.length; i++) {

                    const objEmployee = {
                        employee_id: getEmployee[i]?.dataValues?.id || null,
                        employee_name: getEmployee[i]?.dataValues?.employee_data?.name || null,
                    }



                    dataAll.push(objEmployee)
                }

                return resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = employeeHelper