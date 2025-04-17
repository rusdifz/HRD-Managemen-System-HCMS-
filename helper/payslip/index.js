const models = require("../../models/index")
require('dotenv').config()
const configEnv = process.env
const sha256 = require('sha256')
const moment = require('moment')
const sendEmailHelper = require('../../helper/sendemail');
class payslipQueries {

    static blastPayslip(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // Validasi screet_key
                if (!data.screet_key) return resolve({ error: true, result: { message: "screet_key is required" } });
                if (data?.screet_key !== sha256(configEnv.screet_key)) return resolve({ error: true, result: { message: "screet_key tidak valid" } });

                // Validasi product_digital_id jika ada
                if (data?.queries?.product_digital_id) {
                    const checkValidProductDigital = await models['job_provider'].findOne({
                        where: { id: data?.queries?.product_digital_id }
                    });
                    if (!checkValidProductDigital) return resolve({ error: true, result: { message: "product_digital_id invalid" } });
                }


                // get employee
                const getEmployee = await models['employee'].findAll({
                    where:{
                        is_active:'active',
                    },
                    include:[
                        {
                            model:models['users'],as:'employee_data',
                            attributes:['id','email']
                        }
                    ]
                })

        

                let arrData = [];
                let page = 1;
                const perPage = 100;

                // Fungsi untuk mengambil data dengan pagination
                const fetchData = async (page) => {
                    const whereClause = {
                        tahun: moment().year().toString()
                    };


                    if(data?.queries?.product_digital_id){
                        whereClause.product_digital_id = data?.queries?.product_digital_id;
                     }
                     

                    // if (data?.queries?.year) whereClause.tahun = data?.queries?.year;
                    if (data?.body?.month) whereClause.bulan = data?.body?.month;

                    return await models['m_d_merge_all_ta'].findAll({
                        where: whereClause,
                        limit: perPage,
                        offset: (page - 1) * perPage,
                    });
                };


                // Ambil data untuk halaman pertama
                let getData = await fetchData(page);
                
                arrData = [...arrData, ...getData];

                // Loop untuk mengambil semua halaman
                while (getData?.length === perPage) {
                    page++;
                    getData = await fetchData(page);
                    if (getData?.length > 0) arrData = [...arrData, ...getData];
                }

                // send email
                const sendEmail =async(data)=>{
                        console.log(data,'in sendEmailFunct')
                         const { error, message } =  await sendEmailHelper.emailPayslipSend({
                                email: data?.email,
                                urlFile: configEnv?.base_url_file_payslip + 'payslip/admin/' + data?.urlFile
                            });
                        if (error) return resolve({ error: true, result: message });
                        return true
                }

                if (arrData && arrData.length > 0) {

                    // Loop untuk memproses setiap item data
                    for (let a = 0; a < arrData.length; a++) {

                        // filter employee = 
                        const findEmployee=getEmployee.find(employeData=>employeData?.registration_number_employees===arrData?.[a]?.nik_metranet)
                        // const findEmployee=getEmployee.find((employeData)=>{console.log(employeData?.registration_number_employees)})

      


                        await sendEmail({
                            email: findEmployee?.employee_data?.email,
                            urlFile: configEnv?.base_url_file_payslip + 'payslip/admin/' + arrData[a]?.id
                        })
                        
                        // Pengiriman email menggunakan sendEmailHelper
                        // const { error, message } = sendEmailHelper.emailPayslipSend({
                        //     email: arrData[a].data_employee?.employee_data?.email,
                        //     urlFile: configEnv?.base_url_file_payslip + 'payslip/admin/' + arrData[a]?.id
                        // });
                        // if (error) return resolve({ error: true, result: message });
                    }

                    return resolve({ error: null, result: { message: 'success' } });
                } else {
                    return resolve({ error: true, result: { message: 'master data merge ta kosong' } });
                }

            } catch (error) {
                console.log(error)
                reject(error);
            }
        });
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
                    employee_id: getEmployeeData?.id,
                    product_digital_id: getEmployeeData?.job_provider_id
                }

                if (data?.queries?.year) {
                    whereClause.tahun = data?.queries?.year
                }

                if (data?.queries?.month) {
                    whereClause.bulan = data?.queries?.month
                }



                const getData = await models['m_d_merge_all_ta'].findAll({
                    where: whereClause,
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    order: [['tahun', 'desc']],
                    // attributes: ['id', 'tahun', 'bulan']
                })



                if (!getData) return resolve({ error: true, result: { message: 'error get list' } })

                let arrData = []

                getData.forEach(valPayslip => {
                    arrData.push({
                        id: valPayslip?.id,
                        provider_name: getEmployeeData?.job_provider_data?.name || null,
                        create_at: valPayslip?.bulan + ' - ' + valPayslip?.tahun,
                        file: configEnv?.base_url_file_payslip + 'payslip/admin/' + valPayslip?.id,
                    })

                });



                const countRows = await models['m_d_merge_all_ta'].count({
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
                console.log(error)
                reject(error)
            }
        })
    }

    static publicPayslipFromSeeker(data){
        return new Promise(async(resolve,reject)=>{
          
            const getData= await models['m_d_merge_all_ta'].findOne({
                where:{
                    id:data?.params?.payslip_id
                },
                include:[
                    {
                        model:models['job_provider'],as:'data_product_digital',
                        attributes:['name']
                    }
                ],
                attributes:['id','tahun','bulan','jenis_client','client','skema','employment_status','nik_metranet','name','gaji_pokok','tunjangan_posisi','tunjangan_kompetensi','overtime','rapel_gaji','kompensasi_akhir_kontrak','thr','performance_bonus','lain_lain','keterangan_lain_lain','potongan_absen','pengiriman_fasilitas_kantor','other_1','other_2','premi_karyawan','premi_perusahaan','jht_karyawan','jp_karyawan','total_karyawan','jkk_perusahaan','jht_perusahaan','jp_perusahaan','jkm_perusahaan','total_perusahaan','pajak','kriling','total_allowance','total_deduction','tanggungan_perusahaan','nett_salary','total_biaya','total_bpjs_perusahaan']
            })

            if(!getData) return resolve({error:true, result:{message:'id invalid'}})
            
            return resolve({error:null, result:{message:'success',data:getData}})

                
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