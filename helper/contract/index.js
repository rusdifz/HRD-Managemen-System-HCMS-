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
                                    period: null,
                                    files: []
                                }

                                // Filter data berdasarkan batch_remuneration_id
                                const filteredData = getDocumentTracking.filter(valFilte => {
                                    return valFilte.batch_remuneration_id === uniqueSpvIds[b];
                                });

                                // Loop melalui hasil filter
                                for (const valFilte of filteredData) {


                                    // combine period and provider name
                                    objTracking.period = `${valFilte?.datas_job_provider?.name} periode ${b + 1}`

                                    // get request type 
                                    const getRequestType = await remuneration_detail.findOne({
                                        where: {
                                            batch_remuneration_id: uniqueSpvIds[b],
                                            employee_id: getEmployeeData[a].id,
                                        },
                                        attributes: ['request_type']
                                    });

                                    const objFiles = {
                                        id: valFilte.id,
                                        request_type: getRequestType?.request_type || null,
                                        file: valFilte.file,
                                        status: valFilte.status,
                                        create_at: moment(valFilte.createdAt).format('YYYY-MM-DD HH:mm')
                                    };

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
                if (data?.body.document_id.length < 1) {
                    return resolve({ error: true, result: { message: 'harap pilih data' } })
                }
                // get list employee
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
                })

                const nameEmployee = `${getEmployee?.employee_data?.name.replace(/[.,\s]/g, '')}_${moment(new Date()).format('YYYYMMDDhhmm')}`.toLowerCase();


                const archive = archiver('zip', { zlib: { level: 9 } });
                const zipFilePath = path.join(__dirname, '../../public/zip', `${nameEmployee}.zip`);

                const output = fs.createWriteStream(zipFilePath);

                // Event listener untuk menangani kesalahan saat menulis ke file zip
                output.on('error', err => {
                    // throw err;
                    return resolve({ error: true, result: { message: err } })
                });

                // Mulai membuat file zip
                archive.pipe(output);

                // for (let valDocument of document_id) {
                for (let a = 0; a < document_id.length; a++) {

                    //get tracking document
                    const getTracking = await document_tracking.findOne({
                        where: {
                            id: document_id[a],
                        },
                        attributes: ['file']
                    })

                    if (getTracking) {
                        console.log(getTracking?.file);
                        const fileName = `${getEmployee?.employee_data?.name.split(' ').join('_').toLowerCase()}_${a + 1}.pdf`
                        const downloadFiles = await axios({
                            method: 'GET',
                            url: getTracking.file,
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

                await archive.finalize();

                // Cek apakah file ada
                if (fs.existsSync(zipFilePath)) {

                    resolve({ error: null, result: zipFilePath })
                    // fileStream.pipe(res);
                } else {
                    resolve({ error: true, result: { message: "file tidak ditemukan" } })
                }
            } catch (error) {
                reject(error)
            }
        })
    }


}

module.exports = contactHelper