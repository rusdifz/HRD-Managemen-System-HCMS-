const { sequelize, employee, users, document_job_seeker, job_provider, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, apply_job_score, pretest_modul_detail, master_category, document_tracking, remuneration_detail, job_post, apply_job, apply_job_schedule, apply_job_schedule_detail } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const dayjs = require('dayjs');
const currencyConvertHelper = require('../convert_currency')

class dashboardHelper {

    static getDashboardProvider(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const dataAll = {
                    user_name: data?.member_name
                }

                //get data employee
                const { count: employeeCount, rows: employeeRows } = await employee.findAndCountAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_active: 'active'
                    }
                });


                let countEndContactThisMonth = 0
                let countEndContactNextMonth = 0
                if (employeeRows.length > 0) {
                    // get contract this month
                    const filterThisMonth = employeeRows.filter((valMonth) => moment(valMonth.createdAt).format('MM') === moment(new Date()).format("MM"))
                    countEndContactThisMonth = filterThisMonth.length > 0 ? filterThisMonth.length : 0

                    const filterNextMonth = employeeRows.filter((valNextMonth) => moment(valNextMonth.createdAt).format('MM') === moment(moment(new Date()).add(1, 'months')).format("MM"))
                    countEndContactNextMonth = filterNextMonth.length > 0 ? filterNextMonth.length : 0
                }


                // add data contract_end_this_month to obj
                dataAll.contract_end_this_month = countEndContactThisMonth

                // add data count contract_end_next_month to obj
                dataAll.contract_end_next_month = countEndContactNextMonth

                // add data count employee active to obj
                dataAll.employee_active = employeeCount


                // get list job post
                const getListJob = await job_post.findAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        status_active: 'Active',
                        status_approve: "Approved"
                    },
                    attributes: ['id', 'job_title'],
                    order: [['createdAt', 'desc']],
                    limit: 8
                })


                dataAll.job_post = getListJob.length > 0 ? getListJob : null

                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getDashboardSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                let arrSchedule = []
                const getUser = await users.findByPk(data?.job_seeker_id, {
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
                    attributes: ['name', 'email', 'photo'],
                })

                const dataAll = {
                    name: getUser.name || null,
                    photo_profile: getUser.photo || null,
                    salary_exspectation: `Rp.${await currencyConvertHelper.converToIdr(getUser.data_job_seeker?.[0].salary_exspectation)}` || null,
                    curriculum_vitae: getUser.data_document?.[0].curriculum_vitae || null,
                    photo: getUser.data_document?.[0].photo || null,
                    ktp: getUser.data_document?.[0].ktp || null,
                    kk: getUser.data_document?.[0].kk || null,
                    npwp: getUser.data_document?.[0].npwp || null,
                    bpjs: getUser.data_document?.[0].bpjs || null,
                    schedule: []
                }


                const getListJob = await apply_job.findAll({
                    where: {
                        job_seeker_id: data.job_seeker_id,
                        status_step: "tahap 3",
                    },
                    include: [
                        {
                            model: job_post, as: 'data_job_post',
                            include: [
                                {
                                    model: job_provider, as: 'data_job_provider',
                                    attributes: ['id', 'name']
                                },
                            ],
                            attributes: ['id', 'job_title']
                        },
                    ],
                    attributes: ['job_post_id']
                })


                if (getListJob && getListJob.length > 0) {
                    for (let a = 0; a < getListJob.length; a++) {

                        // get schedule
                        const getSchedule = await apply_job_schedule.findAll({
                            where: {
                                job_post_id: getListJob[a].data_job_post.id,
                                status: 'Active'
                            },
                            attributes: ['id', 'link']
                        })

                        for (let c = 0; c < getSchedule.length; c++) {
                            const getScheduleDetail = await apply_job_schedule_detail.findAll({
                                where: {
                                    apply_job_schedule_id: getSchedule[c]?.dataValues.id
                                },
                                attributes: ['id', 'date', 'time', 'is_used', 'apply_job_schedule_id']
                            })

                            if (getScheduleDetail) {
                                getScheduleDetail.forEach(valScheduleDetail => {
                                    const objDetailSchedule = {
                                        ...valScheduleDetail.dataValues,
                                        schedule_id: getSchedule[c]?.dataValues.id
                                    }

                                    arrSchedule.push(objDetailSchedule)

                                });
                            }
                        }
                    }
                }

                const firstDayOfMonth = dayjs(`${moment(new Date()).format('YYYY')}-${moment(new Date()).format('MM')}-01`); // Tanggal pertama dalam bulan yang diberikan
                const daysInMonth = firstDayOfMonth.daysInMonth(); // Mendapatkan jumlah hari dalam bulan tersebut

                // master_data.list_date = date
                for (let day = 1; day <= daysInMonth; day++) {
                    const currentDate = dayjs(`${moment(new Date()).format('YYYY')}-${moment(new Date()).format('MM')}-${day}`);
                    const dateFormatted = currentDate.format('YYYY-MM-DD'); // Format tanggal 'YYYY-MM-DD'
                    const dayOfWeek = currentDate.format('dddd'); // Mendapatkan nama hari

                    const objDate = {
                        day: dayOfWeek,
                        date: dateFormatted,
                    }

                    if (arrSchedule.length > 0) {
                        for (let b = 0; b < arrSchedule?.length; b++) {
                            if (moment(arrSchedule[b].date).format('YYYY-MM-DD') === dateFormatted) {
                                objDate.is_active = 'active'
                                objDate.schedule_id = arrSchedule[b]?.schedule_id

                                break
                            } else {
                                objDate.is_active = 'unactive'
                                objDate.schedule_id = null
                            }
                        }
                    } else {
                        objDate.is_active = 'unactive'
                        objDate.schedule_id = null
                    }
                    dataAll.schedule.push(objDate)
                }


                resolve({ error: null, result: { message: 'success', data: dataAll } })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = dashboardHelper