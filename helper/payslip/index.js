const models = require("../../models/index")
require('dotenv').config()
const configEnv = process.env
const sha256 = require('sha256')
const puppeteer = require('puppeteer');
const currencyConvertHelper = require('../../middleware/currency')
const moment = require('moment')
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');
const sendEmailHelper = require('../../helper/sendemail');
const job_seeker = require("../../models/job_seeker");
class payslipQueries {

    static blastPayslip(data) {
        return new Promise(async (resolve, reject) => {
            try {

                if (!data.screet_key) return resolve({ error: true, result: { message: "screet_key is required" } })

                if (data?.screet_key !== sha256(configEnv.screet_key)) resolve({ error: true, result: { message: "screet_key tidak valid" } })


                if (data?.queries?.product_digital_id) {
                    const checkValidProductDigital = await models['job_provider'].findOne({
                        where: {
                            id: data?.queries?.product_digital_id
                        }
                    })

                    if (!checkValidProductDigital) return resolve({ error: true, result: { message: "product_digital_id invalid" } })

                }


                let arrData = [];
                let page = 1;
                let perPage = 100;


                const fetchData = async (page) => {
                    const whereClause = {}


                    if (data?.queries?.product_digital_id) {
                        whereClause.product_digital_id = data?.queries?.product_digital_id

                    }

                    if (data?.queries?.year) {
                        whereClause.tahun = data?.queries?.year
                    }

                    if (data?.queries?.month) {
                        whereClause.bulan = data?.queries?.month
                    }


                    return await models['m_d_merge_all_ta'].findAll({
                        where: whereClause,
                        include: [
                            {
                                model: models['job_provider'], as: 'data_product_digital'
                            },
                            {
                                model: models['employee'], as: 'data_employee',
                                include: [
                                    {
                                        model: models['users'], as: 'employee_data',
                                        include: [
                                            {
                                                model: models['job_seeker'], as: 'data_job_seeker',
                                            }
                                        ]

                                    },
                                    {
                                        model: models['master_job_levels'], as: 'job_level',
                                        attributes: ['id', 'job_level_name']
                                    },
                                    {
                                        model: models['master_job_specialists'], as: 'job_specialist',
                                        attributes: ['id', 'job_specialist_name']
                                    },
                                ]
                            }
                        ],
                        limit: perPage,
                        offset: (page - 1) * perPage,
                    })
                }

                // Mengambil data untuk halaman pertama
                let getData = await fetchData(page);



                arrData = [...arrData, ...getData];

                // Selama jumlah data yang diambil sama dengan perPage, lanjutkan ke halaman selanjutnya
                while (getData?.length === perPage) {
                    page++; // Increment halaman
                    getData = await fetchData(page);
                    getData = getData.data?.data;

                    if (getData?.length > 0) {
                        arrData = [...arrData, ...getData];
                    }
                }


                if (arrData && arrData?.length > 0) {
                    let arrDataSave = []
                    const browser = await puppeteer.launch({
                        // executablePath: '/usr/bin/chromium-browser'
                        // executablePath: '/usr/bin/',
                        headless: true,
                        args: ['--no-sandbox', '--disable-setuid-sandbox'],
                        timeout: 60000, // Default is 30 seconds, you can increase it to 60 seconds
                        protocolTimeout: 60000,
                    })
                    for (let a = 0; a < arrData?.length; a++) {

                        const payslipHtml = `
                                                <!DOCTYPE html>
                                            <html lang="en">

                                            <head>
                                                <meta charset="UTF-8">
                                                <meta http-equiv="X-UA-Compatible" content="IE=edge">
                                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                                <title>Payslip</title>
                                                <style>
                                                    /* body {
                                                        background-color: #f7fafc;
                                                        padding: 2rem;
                                                        font-family: Arial, sans-serif;
                                                    } */

                                                    /* .container {
                                                        max-width: 80rem;
                                                        margin: 0 auto;
                                                        background-color: white;
                                                        padding: 2rem;
                                                        border-radius: 0.5rem;
                                                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                                                    } */

                                                    .header {
                                                        display: flex;
                                                        justify-content: space-between;
                                                        align-items: center;
                                                        /* padding-bottom: 1rem; */
                                                        /* margin-bottom: 1rem; */
                                                    }

                                                    .header img {
                                                        margin-bottom: 0.5rem;
                                                    }

                                                    .confident {
                                                        color: #e3342f;
                                                        font-weight: 600;
                                                    }

                                                    .grid {
                                                        display: grid;
                                                        grid-template-columns: repeat(2, 1fr);
                                                        gap: 1rem;
                                                        margin-bottom: 1.5rem;
                                                    }

                                                    .text-right {
                                                        text-align: right;
                                                    }

                                                    .font-bold {
                                                        font-weight: bold;
                                                    }

                                                    .font-semibold {
                                                        font-weight: 600;
                                                    }

                                                    .table-detail {
                                                        width: 100%;
                                                        border-collapse: collapse;
                                                        /* margin-bottom: 1.5rem; */
                                                    }

                                                    .table-payment {
                                                        width: 100%;
                                                        border-collapse: collapse;
                                                        /* margin-bottom: 1.5rem; */
                                                    }

                                                    .table-detail th,
                                                    .table-detail td {
                                                        padding: 5px;
                                                        border: 1px solid #d2d6dc;
                                                    }

                                                    .table-payment th,
                                                    .table-payment td {
                                                        padding: 5px;
                                                    }

                                                    .table-detail thead {
                                                        background-color: #e2e8f0;
                                                    }

                                                    .table-detail .text-left {
                                                        text-align: left;
                                                    }

                                                    .table-detail .text-right {
                                                        text-align: right;
                                                    }

                                                    .benefits {
                                                        width: 50%;
                                                        margin-bottom: 1rem;
                                                    }

                                                    .benefits h2 {
                                                        font-weight: 600;
                                                        margin-bottom: 0.5rem;
                                                    }

                                                    .footer-note {
                                                        margin-top: 1.5rem;
                                                        text-align: center;
                                                        font-size: 0.75rem;
                                                    }

                                                    .text-xs {
                                                        font-size: 0.75rem;
                                                    }

                                                    .border {
                                                        border-top: 1px solid #d2d6dc;
                                                        border-bottom: 1px solid #d2d6dc;
                                                        /* padding-top: 1rem; */
                                                        /* padding-bottom: 1rem; */
                                                        /* margin-bottom: 1.5rem; */
                                                    }
                                                </style>
                                            </head>

                                            <body>
                                                <div class="container">
                                                    <!-- Header -->
                                                    <div class="header">
                                                        <table style="width: 100%">
                                                            <tr>
                                                                <td>
                                                                    <img
                                                                        src="data:image/png;base64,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" />
                                                                </td>
                                                                <td style="text-align: right"><span class="confident">*CONFIDENTIAL</span></td>
                                                            </tr>
                                                        </table>

                                                    </div>

                                                    <!-- Payslip Information -->
                                                    <table style="width: 100%">
                                                        <tr>
                                                            <td><span class="font-bold">PAYSLIP</span></td>
                                                            <td style="text-align: right"><span
                                                                    class="font-bold">${arrData[a]?.data_product_digital?.name || '-'}</span></td>
                                                        </tr>
                                                    </table>
                                                    <br>
                                                    <!-- Payslip Details -->
                                                    <table style="width: 100%">
                                                        <tbody>
                                                            <tr>
                                                                <td class="font-semibold">Payroll cut off</td>
                                                                <td>: ${arrData[a]?.bulan} - ${arrData[a]?.tahun}</td>
                                                                <td class="font-semibold">${arrData?.[a]?.data_employee?.job_specialist?.job_specialist_name || '-'}</td>
                                                                <td>: ${arrData?.[a]?.data_employee?.job_level?.job_level_name || '-'}</td>
                                                            </tr>
                                                            <tr>
                                                                <td class="font-semibold">ID Name</td>
                                                                <td>: ${arrData?.[a]?.data_employee?.registration_number_employees || '-'} / ${arrData[a].data_employee?.employee_data?.name || '-'}</td>
                                                                <td class="font-semibold">PTKP</td>
                                                                <td>: ${arrData?.[a]?.data_employee?.ptkp_status || '-'} </td>
                                                            </tr>
                                                            <tr>
                                                                <td class="font-semibold">Job Position</td>
                                                                <td>: ${arrData?.[a]?.data_employee?.job_specialist?.job_specialist_name || '-'}</td>
                                                                <td class="font-semibold">NPWP</td>
                                                                <td>: ${arrData?.[a]?.data_employee?.employee_data?.data_job_seeker?.npwp_number || '-'} </td>
                                                            </tr>
                                                            <tr>
                                                                <td class="font-semibold">Organization</td>
                                                                <td>: ${arrData[a]?.data_product_digital?.name || '-'}</td>
                                                                <td></td>
                                                                <td></td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                    <br>

                                                    <!-- Earnings and Deductions Table -->
                                                    <table class="table-detail">
                                                        <thead>
                                                            <tr>
                                                                <th class="text-left font-semibold" colspan="2">Earnings</th>
                                                                <th class="text-left font-semibold" colspan="2">Deductions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            <tr>
                                                                <td class="py-2 text-left">Basic Salary</td>
                                                                <td class="py-2 text-right border-r border-gray-300">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.gaji_pokok)}
                                                                </td>
                                                                <td class="py-2 text-left">JHT Employee</td>
                                                                <td class="py-2 text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jp_2_00)}</td>
                                                            </tr>
                                                            <tr>
                                                                <td class="py-2 text-left">JHT Employee Allowance</td>
                                                                <td class="py-2 text-right border-r">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jp_2_00)}</td>
                                                                <td class="py-2 text-left">Jaminan Pensiun Employee</td>
                                                                <td class="py-2 text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jp_1_00)}</td>
                                                            </tr>
                                                            <tr>
                                                                <td class="py-2 text-left">JP Employee Allowance</td>
                                                                <td class="py-2 text-right border-r">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jp_1_00)}</td>
                                                                <td class="py-2 text-left">THR Paid</td>
                                                                <td class="py-2 text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.thr)}</td>
                                                            </tr>
                                                            <tr>
                                                                <td class="py-2 text-left">Tunjangan Posisi</td>
                                                                <td class="py-2 text-right border-r">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.tunjangan_posisi)}</td>
                                                                <td></td>
                                                                <td></td>
                                                            </tr>
                                                            <tr>
                                                                <td class="py-2 text-left">THR</td>
                                                                <td class="py-2 text-right border-r">Rp. ${await currencyConvertHelper.converToIdr(arrData[a].thr)}</td>
                                                                <td></td>
                                                                <td></td>
                                                            </tr>
                                                            <tr class="border border-gray-300">
                                                                <td class="py-2 font-bold text-left">Total Earnings:</td>
                                                                <td class="py-2 font-bold text-right border-r">
                                                                Rp. ${await currencyConvertHelper.converToIdr(Number(arrData[a].thr) + Number(arrData[a].tunjangan_posisi) + Number(arrData[a].bpjstk_iuran_jp_1_00) + Number(arrData[a].bpjstk_iuran_jp_2_00) + Number(arrData[a].gaji_pokok))}
                                                                </td>
                                                                <td class="py-2 font-bold text-left">Total Deductions:</td>
                                                                <td class="py-2 font-bold text-right">
                                                                Rp. ${await currencyConvertHelper.converToIdr(Number(arrData[a]?.bpjstk_iuran_jp_2_00) + Number(arrData[a]?.bpjstk_iuran_jp_1_00) + Number(arrData[a].thr))}
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>

                                                    <!-- Take Home Pay -->
                                                    <div class="text-right">
                                                        <p class="text-xl font-bold">Take Home Pay: Rp. ${await currencyConvertHelper.converToIdr((Number(arrData[a]?.thr) + Number(arrData[a]?.tunjangan_posisi) + Number(arrData[a]?.bpjstk_iuran_jp_1_00) + Number(arrData[a].bpjstk_iuran_jp_2_00) + Number(arrData[a].gaji_pokok)) + (Number(arrData[a]?.bpjstk_iuran_jp_2_00) + Number(arrData[a]?.bpjstk_iuran_jp_1_00) + Number(arrData[a].thr)))}  </p>
                                                    </div>
                                                    <!-- Transfer Information -->
                                                    <div class="border">
                                                        <table style="width: 100%">
                                                            <tr>
                                                                <td colspan="2" class="font-semibold">Transfer to:</td>
                                                            </tr>
                                                            <tr>
                                                                <td>
                                                                    [${moment(new Date()).format('DD MMM YYYY')}] ${arrData?.[a]?.data_employee?.employee_data?.data_job_seeker?.bank_name || '****'} - ${arrData?.[a]?.data_employee?.employee_data?.data_job_seeker?.bank_account_number || '-'} a/n ${arrData?.[a]?.data_employee?.employee_data?.data_job_seeker?.bank_account_name || '-'} 
                                                                </td>
                                                                <td style="text-align: right">
                                                                    Rp. ${await currencyConvertHelper.converToIdr((Number(arrData[a].thr) + Number(arrData[a].tunjangan_posisi) + Number(arrData[a].bpjstk_iuran_jp_1_00) + Number(arrData[a].bpjstk_iuran_jp_2_00) + Number(arrData[a].gaji_pokok)) + Number(arrData[a]?.bpjstk_iuran_jp_2_00) + Number(arrData[a].thr))
                            } 
                                                                </td>
                                                            </tr >
                                                        </table >
                                                    </div >
                                                  
                                                    <div class="benefits">
                                                        <h2 class="font-semibold">Benefits*</h2>
                                                        <table class="table-payment">
                                                            <tbody>
                                                                <tr>
                                                                    <td class="text-left">PPH 21 Benefit</td>
                                                                    <td class="text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.pajak || 0)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td class="text-left">JKK</td>
                                                                    <td class="text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jkk_0_24 || 0)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td class="text-left">JKM</td>
                                                                    <td class="text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jkm_0_30 || 0)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td class="text-left">JHT Company</td>
                                                                    <td class="text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jht_3_70 || 0)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td class="text-left">Jaminan Pensiun Company</td>
                                                                    <td class="text-right">Rp. ${await currencyConvertHelper.converToIdr(arrData[a]?.bpjstk_iuran_jp_2_00 || 0)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td class="font-bold text-left">Total Benefits:</td>
                                                                    <td class="font-bold text-right">Rp. ${await currencyConvertHelper.converToIdr(Number(arrData[a]?.pajak || 0) + Number(arrData[a]?.bpjstk_iuran_jkk_0_24 || 0) + Number(arrData[a]?.bpjstk_iuran_jkm_0_30 || 0) + Number(arrData[a]?.bpjstk_iuran_jht_3_70 || 0) + Number(arrData[a]?.bpjstk_iuran_jp_2_00 || 0))}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                    <p class="text-xs">*These are the benefits you'll get from the company, but not included in your take home pay
                                                        (THP)</p>
                                                        <div class="footer-note">
                                                            <p>
                                                                HARAP DIPERHATIKAN ISI PERNYATAAN INI ADALAH BAHASA KECUALI DAN DALAM ARTIKEL UNTUK KEPERLUAN PAJAK,
                                                                HUKUM, ATAU KEPENTINGAN
                                                                PERUSAHAAN SETIAP PELANGGARAN ATAS KEWAJIBAN MENJAGA KERAHASIAAN INI ADALAH BENTUK SANKSI, YANG MUNGKIN
                                                                BERUPA TINDAKAN KESEPAKATAN.
                                                            </p>
                                                        </div>
                                                </div >
                                            </body >
                                            </html >

                    `;

                        const filePath = path.join(__dirname, `../../public/payslip/payslip-${moment(new Date()).format('YYYYMMDD')}-${arrData[a].data_employee?.employee_data?.name.replace(/\s/g, '').toLowerCase().toLowerCase()}.pdf`);

                        // Buat directory jika belum ada
                        if (!fs.existsSync(path.join(__dirname, '../../public/payslip/'))) {
                            fs.mkdirSync(path.join(__dirname, '../../public/payslip'));
                        }

                        // Generate PDF using Puppeteer
                        // const browser = await puppeteer.launch();
                        // const browser = await puppeteer.launch({
                        //     args: ['--no-sandbox', '--disable-setuid-sandbox']
                        // });
                        // const browser = await puppeteer.launch({
                        //     // executablePath: '/usr/bin/chromium-browser'
                        //     // executablePath: '/usr/bin/',
                        //     headless: true,
                        //     args: ['--no-sandbox', '--disable-setuid-sandbox']
                        // })
                        const page = await browser.newPage();

                        // Set content to HTML template
                        await page.setContent(payslipHtml, { waitUntil: 'networkidle0' });

                        // Save the PDF
                        await page.pdf({ path: filePath, format: 'A4' });



                        arrDataSave.push({
                            id: nanoid(),
                            year: moment(new Date()).format('YYYY'),
                            month: data?.body?.month,
                            job_provider_id: arrData?.[a].data_product_digital?.id,
                            employee_id: arrData?.[a].data_employee?.id,
                            file: `${configEnv.base_url}public/payslip/payslip-${moment(new Date()).format('YYYYMMDD')}-${arrData[a].data_employee?.employee_data?.name.replace(/\s/g, '').toLowerCase()}.pdf`
                        })


                        // send email
                        const { error, message } = sendEmailHelper.emailPayslipSend({ email: arrData[a].data_employee?.employee_data?.email, urlFile: `${configEnv.base_url}public/payslip/payslip-${moment(new Date()).format('YYYYMMDD')}-${arrData[a].data_employee?.employee_data?.name.replace(/\s/g, '').toLowerCase()}.pdf` })
                        if (error) {
                            return resolve({ error: true, result: message })
                        }

                    }

                    await browser.close();

                    if (arrDataSave.length > 0) {
                        let arrSortNoDuplicate = []
                        for (let b = 0; b < arrDataSave.length; b++) {
                            const checkData = await models['payslip_history'].findOne({
                                where: {
                                    year: arrDataSave[b]?.year,
                                    month: arrDataSave[b]?.month,
                                    job_provider_id: arrDataSave[b]?.job_provider_id,
                                    employee_id: arrDataSave[b]?.employee_id,
                                },
                                include: [
                                    {
                                        model: models['employee'], as: 'data_employee',
                                        include: [
                                            {
                                                model: models['users'], as: 'employee_data',
                                                include: [
                                                    {
                                                        model: models['job_seeker'], as: 'data_job_seeker',
                                                    }
                                                ]

                                            },
                                            {
                                                model: models['master_job_levels'], as: 'job_level',
                                                attributes: ['id', 'job_level_name']
                                            },
                                            {
                                                model: models['master_job_specialists'], as: 'job_specialist',
                                                attributes: ['id', 'job_specialist_name']
                                            },
                                        ]
                                    }
                                ],
                            })

                            if (checkData) {

                                if (checkData?.file) {
                                    fs.unlink(checkData?.file?.split(configEnv.base_url)[1], (err) => {
                                        if (err) {
                                            console.log('Error saat menghapus file:', err);
                                            return;
                                        }
                                        console.log('hapus file success dan update success');
                                    });
                                }

                                await checkData.update({
                                    file: `${configEnv.base_url}public/payslip/payslip-${moment(new Date()).format('YYYYMMDD')}-${checkData?.data_employee?.employee_data?.name.replace(/\s/g, '').toLowerCase()}.pdf`
                                })
                            } else {
                                arrSortNoDuplicate.push({
                                    id: nanoid(),
                                    year: arrDataSave[b]?.year,
                                    month: arrDataSave[b]?.month,
                                    job_provider_id: arrDataSave[b]?.job_provider_id,
                                    employee_id: arrDataSave[b]?.employee_id,
                                    file: `${configEnv.base_url}public/payslip/payslip-${moment(new Date()).format('YYYYMMDD')}-${checkData?.data_employee?.employee_data?.name.replace(/\s/g, '').toLowerCase()}.pdf`
                                })
                            }

                        }

                        if (arrSortNoDuplicate?.length > 0) {

                            await models['payslip_history'].bulkCreate(arrSortNoDuplicate, {
                                validate: true,
                                individualHooks: true
                            });
                        }

                    }
                } else {
                    return resolve({ error: true, result: { message: 'master data merge ta kosong' } })
                }

                return resolve({ error: null, result: { message: 'success' } })

            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }

    static payslipFromSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {

                let page = Number(data?.queries?.paginate);
                let perPage = Number(data?.queries?.limit);

                const getEmployeeData = await models['employee'].findOne({
                    where: {
                        job_seeker_id: data?.decoded?.userId,
                        is_active: 'active'
                    },
                    include: [
                        {
                            model: models['job_provider'], as: 'job_provider_data'
                        }
                    ],
                })

                if (!getEmployeeData) return resolve({ error: true, result: { message: 'employee belum terdaftar' } })

                const whereClause = {
                    employee_id: getEmployeeData?.id
                }

                if (data?.queries?.year) {
                    whereClause.year = data?.queries?.year
                }

                if (data?.queries?.month) {
                    whereClause.month = data?.queries?.month
                }

                const getData = await models['payslip_history'].findAll({
                    where: whereClause,
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    order: [['year', 'desc']],
                    attributes: ['id', 'month', 'file', 'createdAt']
                })

                if (!getData) return resolve({ error: true, result: { message: 'error get list' } })

                let arrData = []

                getData.forEach(valPayslip => {
                    arrData.push({
                        id: valPayslip?.id,
                        provider_name: getEmployeeData?.job_provider_data?.name || null,
                        create_at: moment(valPayslip?.createdAt).format('DD MMMM YYYY || HH:mm'),
                        file: valPayslip?.file,
                    })

                });



                const countRows = await models['payslip_history'].count({
                    where: whereClause,
                })

                const count = countRows / 5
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
                            payslip_list: arrData?.length > 0 ? arrData : null
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static payslipFromJobProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {


                let page = Number(data?.queries?.paginate);
                let perPage = Number(data?.queries?.limit);

                const whereClause = {
                    job_provider_id: data.decoded?.providerId
                }
                if (data?.queries?.year) {
                    whereClause.year = data?.queries?.year
                }

                if (data?.queries?.month) {
                    whereClause.month = data?.queries?.month
                }
                if (data?.queries?.employee_id) {
                    whereClause.employee_id = data?.queries?.employee_id
                }

                const getData = await models['payslip_history'].findAll({
                    where: whereClause,
                    include: [
                        {
                            model: models['employee'], as: "data_employee",
                            include: [
                                {
                                    model: models['users'], as: 'employee_data',
                                    attributes: ['name', 'photo']
                                }
                            ]
                        }
                    ],
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    order: [['year', 'desc']],
                    attributes: ['month', 'file']
                })

                if (!getData) return resolve({ error: true, result: { message: 'error get list' } })

                let arrData = []
                getData.forEach(valPaySlip => {
                    arrData.push({
                        photo: valPaySlip?.data_employee?.employee_data?.photo,
                        name: valPaySlip?.data_employee?.employee_data?.name,
                        created_at: moment(valPaySlip?.created_at).format('DD MMMM YYYY || HH:mm'),
                        file: valPaySlip?.file
                    })
                });

                const countRows = await models['payslip_history'].count({
                    where: whereClause,
                })

                const count = countRows / 5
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
                            limit: perPage,
                            is_page: page,
                            year: data?.queries?.year || 'all',
                            month: data?.queries?.month || 'all',
                            employee_id: data?.queries?.employee_id || 'all',
                            payslip_list: arrData?.length > 0 ? arrData : null
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = payslipQueries