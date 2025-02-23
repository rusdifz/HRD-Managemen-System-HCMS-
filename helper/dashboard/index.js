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

                console.log(data)
                let arrSchedule = []
                const getUser = await users.findByPk(data?.job_seeker_id, {
                    include: [
                        {
                            model: job_seeker, as: 'data_job_seeker',
                            // attributes: ['id', 'gender', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation']
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'bank_account_number', 'salary_exspectation', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'gender']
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
                    curriculum_vitae: getUser.data_document?.[0]?.curriculum_vitae || null,
                    photo: getUser.data_document?.[0]?.photo || null,
                    ktp: getUser.data_document?.[0]?.ktp || null,
                    kk: getUser.data_document?.[0]?.kk || null,
                    npwp: getUser.data_document?.[0]?.npwp || null,
                    bpjs: getUser.data_document?.[0]?.bpjs || null,
                    is_complate_profile: true,
                    is_complate_pretest: true,
                    schedule: []
                }
                if (data?.mitra_id) {
                    if (getUser.data_document) {
                        // Ambil semua field-nya
                        const fieldValues = Object.values({
                            curriculum_vitae: getUser.data_document?.[0]?.curriculum_vitae || null,
                            photo: getUser.data_document?.[0]?.photo || null,
                            ktp: getUser.data_document?.[0]?.ktp || null,
                            kk: getUser.data_document?.[0]?.kk || null,
                            npwp: getUser.data_document?.[0]?.npwp || null,
                            bpjs: getUser.data_document?.[0]?.bpjs || null,
                        });

                        // Periksa apakah ada setidaknya satu field yang kosong atau null
                        const isAnyFieldEmptyOrNull = fieldValues.some(value => value === null || value === '');
                        dataAll.is_complate_profile = isAnyFieldEmptyOrNull ? false : true;
                    }

                    if (data?.data_job_seeker) {

                        // check employee data
                        const fieldFormSeeker = Object.values({
                            place_birth: getUser.data_job_seeker?.[0].place_birth || null,
                            date_birth: getUser.data_job_seeker?.[0].date_birth || null,
                            linkedin: getUser.data_job_seeker?.[0].linkedin || null,
                            handphone: getUser.data_job_seeker?.[0].handphone || null,
                            residential_address: getUser.data_job_seeker?.[0].residential_address || null,
                            address_on_identity_card: getUser.data_job_seeker?.[0].address_on_identity_card || null,
                            marital_status: getUser.data_job_seeker?.[0].marital_status || null,
                            identity_number: getUser.data_job_seeker?.[0].identity_number || null,
                            bank_account_number: getUser.data_job_seeker?.[0].bank_account_number || null,
                            bank_name: getUser.data_job_seeker?.[0].bank_name || null,
                            emergency_name: getUser.data_job_seeker?.[0].emergency_name || null,
                            emergency_number: getUser.data_job_seeker?.[0].emergency_number || null,
                            emergency_status: getUser.data_job_seeker?.[0].emergency_status || null,
                            scope: getUser.data_job_seeker?.[0].scope || null,
                            gender: getUser.data_job_seeker?.[0].gender || null,
                            salary_exspectation: getUser.data_job_seeker?.[0].salary_exspectation || null,
                        });

                        // Periksa apakah ada setidaknya satu field yang kosong atau null
                        const isAnyFielSeeker = fieldFormSeeker.some(value => value === null || value === '');
                        dataAll.is_complate_profile = isAnyFielSeeker ? false : true;
                    }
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

    static getDashboardMitra(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const page = Number(data.queries?.paginate);
                const perPage = Number(data.queries?.limit);

                const whereClause = {
                    mitra_id: data?.decoded?.mitraId,
                    is_status: 'active',
                    role: 'jobseeker',
                }

                const getMitra = await users.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: job_seeker, as: 'data_job_seeker',
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'work_position', 'salary_exspectation', 'bootcamp']
                        },
                        {
                            model: experience_job_seeker, as: 'data_experience',
                            attributes: ['department', 'company_name', 'employment_contract', 'start_working', 'end_working', 'location']
                        },
                        {
                            model: education_job_seeker, as: 'data_education',

                            attributes: ['institute_name', 'degree', 'education_program', 'start_study', 'end_study', 'ipk'],
                            order: [['start_working', 'asc']],
                            // limit: 1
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
                    limit: perPage,
                    offset: (page - 1) * perPage,
                    attributes: ['id', 'name', 'email', 'photo', 'is_status', 'created_at']

                })

                if (!getMitra) return resolve({ error: null, result: { message: "error get list" } })

                const summary = {
                    total_active_talent: getMitra?.length, //talent mitra active
                    total_registered_talent: 0,
                    total_talent_in_hirring_process: 0,
                    total_talent_hired: 0,
                    total_talent_failed_process: 0
                }


                // get job provider
                const getJobProvider = await job_provider.findAll({
                    attributes: ['id', 'name']
                })

                // get jobpost
                const getJobPost = await job_post.findAll({
                    where: {
                        drafting: "false",
                        status_approve: 'Approved',

                    },
                    order: [['createdAt', 'asc']]
                })

                // get job apply
                const getApplyJob = await apply_job.findAll({
                    where: {
                        selection_path: 'selection',
                    },
                    attributes: ['id', 'job_post_id', 'job_seeker_id', 'status_step', 'selection_path']
                })






                let arrDataTalent = []
                let arrJobProvider = []
                for (let a = 0; a < getMitra.length; a++) {


                    const objData = {
                        id: getMitra[a]?.dataValues?.id,
                        photo: getMitra[a]?.dataValues?.photo,
                        name: getMitra[a]?.dataValues?.name,
                        salary_expectation: Number(getMitra[a]?.data_job_seeker[0]?.salary_exspectation) || 0,
                        education: null,
                        experience: 0,
                        is_active: getMitra?.[a]?.dataValues?.is_status === 'active' ? true : false,
                        score: 0,
                        created_at: moment(getMitra[a]?.dataValues?.created_at).format('DD MMM YYYY || HH:mm'),
                    }

                    //hitung selesi tahun experience
                    const experienceData = getMitra[a]?.dataValues?.data_experience


                    // count sumary tracking
                    const applyJobUser = getApplyJob.filter(applyJobDatas => applyJobDatas?.job_seeker_id == Number(getMitra[a]?.dataValues?.id))


                    if (applyJobUser?.length > 0) {
                        applyJobUser.forEach(trackingDatas => {
                            if (trackingDatas?.status_step === "tahap 1" || trackingDatas?.status_step === "tahap 2" || trackingDatas?.status_step === "tahap 3" || trackingDatas?.status_step === "tahap 4" || trackingDatas?.status_step === "tahap 5") {
                                summary.total_talent_in_hirring_process += 1
                            } else if (trackingDatas?.status_step === "done")
                                summary.total_talent_hired += 1
                        });
                    }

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
                    const EducationData = getMitra[a]?.dataValues?.data_education
                    if (EducationData?.length > 0) {

                        for (let loopEducation = 0; loopEducation < EducationData.length; loopEducation++) {

                            objData.education = EducationData[EducationData?.length - 1]?.degree
                        }
                    }




                    arrDataTalent.push(objData)
                }

                for (let jobProviderLoop = 0; jobProviderLoop < getJobProvider.length; jobProviderLoop++) {
                    const objDataJobProvider = {
                        id: getJobProvider?.[jobProviderLoop]?.id,
                        name: getJobProvider?.[jobProviderLoop]?.name,
                        count_invitation: 0,
                        count_onprocess: 0,
                        count_selected: 0,
                        total_trasaction: 0
                    }

                    const countJobPost = getJobPost.filter(valJobPost => valJobPost?.job_provider_id === getJobProvider?.[jobProviderLoop]?.id)


                    let countApplyJob = []
                    if (countJobPost?.length > 0) {


                        // filter job post berdasarkan job provider
                        countJobPost.forEach(jobPostDatas => {


                            const countApplyJobs = getApplyJob.filter(valApplyJob => valApplyJob?.job_post_id === jobPostDatas?.id)

                            countApplyJobs.forEach(valJobPost => {
                                countApplyJob.push({
                                    id: valJobPost?.id,
                                    job_seeker_id: valJobPost?.job_seeker_id
                                })
                            });
                        });
                    }



                    arrDataTalent.forEach(valTalent => {

                        // console.log(valTalent?.id)

                        // filter apply job berdasarkan talent dari mitra
                        const countApplyJobByTalentId = countApplyJob?.filter(valApplyJobTalent => valApplyJobTalent?.job_seeker_id == Number(valTalent?.id))

                        // jika ada akan menghitung berdasarkna status step
                        if (countApplyJobByTalentId && countApplyJobByTalentId?.length > 0) {

                            objDataJobProvider.total_trasaction += Number(countApplyJobByTalentId?.length)
                            countApplyJobByTalentId.forEach(valApply => {

                                if (valApply?.status_step === 'apply') {
                                    objDataJobProvider.count_invitation += 1
                                } else if (valApply?.status_step === 'done') {
                                    objDataJobProvider.count_selected += 1
                                } else {
                                    objDataJobProvider.count_onprocess += 1
                                }
                            })
                        }
                    });


                    // console.log(objDataJobProvider)

                    arrJobProvider.push(objDataJobProvider)

                }

                // Cari job provider dengan total transaksi terbesar
                const highestProvider = arrJobProvider.reduce((max, item) =>
                    item.total_trasaction > max.total_trasaction ? item : max, arrJobProvider[0] || null);

                const countAllRows = await users.count({
                    where: whereClause
                })


                const count = countAllRows / perPage
                let paginate = []
                for (let i = 0; i < count; i++) {
                    const element = i + 1;
                    paginate.push(element)
                }

                return resolve({
                    error: null,
                    result: {
                        message: 'success',
                        data: {
                            paginate: paginate,
                            is_page: page,
                            summary: summary,
                            job_provider_list: highestProvider,
                            talent_list: arrDataTalent
                        }
                    }
                })
            } catch (error) {
                console.log({ errors: error })
                reject(error)
            }
        })
    }

}

module.exports = dashboardHelper