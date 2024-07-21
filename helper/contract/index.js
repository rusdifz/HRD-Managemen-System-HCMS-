const { sequelize, document_tracking, remuneration_detail, employee, job_provider, users } = require("../../models/index")
const { nanoid } = require('nanoid');
const sha256 = require('sha256');
const moment = require('moment')
const path = require('path');
const util = require('util');
const fs = require('fs');
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const axios = require('axios').default;
const archiver = require('archiver');
require('dotenv').config()
const sendEmailHelper = require('../../helper/sendemail')
const configEnv = process.env
class contactHelper {

    static trackingCotract(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get id employee
                const getEmployeeData = await employee.findAll({
                    where: {
                        job_seeker_id: data?.user_id,
                    },
                    attributes: ['id'],
                    order: [['createdAt', 'asc']]
                })

                let dataAll = []

                if (getEmployeeData && getEmployeeData.length > 0) {
                    for (let a = 0; a < getEmployeeData.length; a++) {
                        // // get tracking document
                        const getDocumentTracking = await document_tracking.findAll({
                            where: {
                                employee_id: getEmployeeData[a].id,
                            },
                            include: [
                                {
                                    model: job_provider, as: 'datas_job_provider',
                                    attributes: ['id', 'name']
                                },
                            ],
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
                                    // period: b + 1,
                                    batch_remuneration_id: uniqueSpvIds[b],
                                    period: null,
                                    files: []
                                }

                                // Filter data berdasarkan batch_remuneration_id
                                const filteredData = getDocumentTracking.filter(valFilte => {
                                    return valFilte.batch_remuneration_id === uniqueSpvIds[b];
                                });

                                // Loop melalui hasil filter
                                // for (const valFilte of filteredData) {
                                for (let c = 0; c < filteredData.length; c++) {


                                    // combine period and provider name
                                    // objTracking.period = `${valFilte?.datas_job_provider?.name} periode ${b + 1}`
                                    objTracking.period = `${filteredData[c]?.datas_job_provider?.name} periode ${b + 1}`



                                    // get request type 
                                    const getRequestType = await remuneration_detail.findOne({
                                        where: {
                                            batch_remuneration_id: uniqueSpvIds[b],
                                            employee_id: getEmployeeData[a].id,
                                        },
                                        attributes: ['request_type']
                                    });

                                    const objFiles = {
                                        id: filteredData[c].id,
                                        request_type: getRequestType?.request_type || null,
                                        file: filteredData[c].file,
                                        status: filteredData[c].status,
                                        create_at: moment(filteredData[c].createdAt).format('YYYY-MM-DD HH:mm'),
                                        next_status: null
                                    };

                                    if (filteredData[c].status == "sent") {
                                        objFiles.next_status = "employee signed"
                                    }
                                    if (filteredData[c].status == "employee signed") {
                                        objFiles.next_status = "full signed"
                                    }

                                    objTracking.files.push(objFiles);


                                }
                                dataAll.push(objTracking)
                            }
                        }
                    }
                }

                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static downloadTrackingCotract(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const document_id = data?.body.document_id
                // const document_id = ["1", "6"]
                if (document_id.length < 1) {
                    return resolve({ error: true, result: { message: 'Harap pilih data' } });
                }

                const getEmployee = await employee.findOne({
                    where: {
                        job_seeker_id: data?.job_seeker_id,
                    },
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['id', 'name']
                        }
                    ],
                    attributes: ['id']
                });

                const nameEmployee = `${getEmployee?.employee_data?.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYYYMMDDhhmmss')}`.toLowerCase();

                const archive = archiver('zip', { zlib: { level: 9 } });
                const zipFilePath = path.join(__dirname, '../../public/zip', `${nameEmployee}.zip`);

                const output = fs.createWriteStream(zipFilePath);

                output.on('error', err => {
                    reject(err);
                });

                output.on('close', () => {
                    resolve(zipFilePath);
                });

                archive.pipe(output);

                for (let a = 0; a < document_id.length; a++) {
                    const getTracking = await document_tracking.findOne({
                        where: {
                            id: document_id[a],
                        },
                        attributes: ['file']
                    });

                    if (getTracking) {
                        const fileName = `${getEmployee?.employee_data?.name.split(' ').join('_').toLowerCase()}_${a + 1}.pdf`;
                        const downloadFiles = await axios({
                            method: 'GET',
                            url: getTracking.file,
                            responseType: 'stream'
                        });

                        if (!downloadFiles || !downloadFiles.data) {
                            throw new Error('Failed to download file');
                        }

                        const filename = fileName;
                        archive.append(downloadFiles.data, { name: filename });
                    }
                }

                await archive.finalize();

                fs.access(zipFilePath, fs.constants.F_OK, (err) => {
                    if (err) {
                        reject(new Error('File not found'));
                    } else {
                        resolve({ error: null, result: zipFilePath });
                    }
                });
            } catch (error) {
                reject(error);
            }
        });
    }
    static uploadContract(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get employee data
                const getEmployeeData = await employee.findOne({
                    where: {
                        job_seeker_id: data?.user_id,
                        is_active: "active"
                    },
                    order: [['createdAt', 'desc']],
                    attributes: ['id', 'job_provider_id']
                })

                const getLasTracking = await document_tracking.findOne({
                    where: {
                        employee_id: getEmployeeData?.id,
                        job_provider_id: getEmployeeData?.job_provider_id,
                        batch_remuneration_id: data?.batch_remuneration_id,
                    },
                    attributes: ['batch_remuneration_id', 'status', 'job_provider_id', 'employee_id'],
                    order: [['id', 'desc']]
                })

                if (!getLasTracking) return resolve({ error: true, result: { message: 'id tidak valid' } })
                let status
                if (getLasTracking.status === "sent") {
                    status = "employee signed"
                }
                const payloadTracking = {
                    batch_remuneration_id: getLasTracking?.batch_remuneration_id,
                    job_provider_id: getLasTracking?.job_provider_id,
                    employee_id: getLasTracking?.employee_id,
                    file: `${configEnv?.base_url}${data?.files?.file_contract[0]?.path}`,
                    status: status,
                }

                await document_tracking.create(payloadTracking)
                return resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static reUploadContract(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await document_tracking.findByPk(data?.tracking_id)
                if (!checkData) return resolve({ error: true, result: { message: 'id tidak valid' } })

                if (data.files.file_contract) {
                    if (checkData?.file) {
                        fs.unlink(checkData?.file?.split(configEnv.base_url)[1], (err) => {
                            if (err) {
                                console.log('Error saat menghapus file:', err);
                            }
                            console.log('hapus file success dan update success');
                        });
                    }
                }

                await checkData.update({
                    file: `${configEnv?.base_url}${data?.files?.file_contract[0]?.path}`,
                })

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }


}

module.exports = contactHelper