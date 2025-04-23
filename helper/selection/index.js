const { sequelize, job_post, apply_job, users, job_seeker, job_provider, experience_job_seeker, education_job_seeker, certificate_job_seeker, document_job_seeker, pretest_modul_used, pretest_modul_detail_used, pretest_modul_detail, apply_job_score, freetest_question, freetest_multiple_choice_answer, apply_job_answer, apply_job_schedule, apply_job_schedule_detail, master_category, grade_default, grade_selection, room_message, detail_message, link_result_inteview, grade_selection_score, quantitative_score, employee, freetest_modul } = require("../../models/index")
const { nanoid } = require('nanoid');
const sha256 = require('sha256');
const moment = require('moment')
const dayjs = require('dayjs');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const XLSX = require('xlsx');
const path = require('path')
const fs = require('fs');
const axios = require('axios').default;
const sendEmailHelper = require('../../helper/sendemail');
const notificationHelper = require('../../helper/notification')
const configEnv = process.env
require('dotenv').config()
class selectionHelper {

    static getSelectOption(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getDataJobPost = await job_post.findAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        status_approve: "Aproved",
                        status_active: "Active"
                    },
                    order: [['job_title', 'asc']],
                    attributes: ['id', 'job_title']
                })

                if (!getDataJobPost) {
                    return resolve({
                        error: null, result: {
                            message: 'success',
                            data: []
                        }
                    })
                }

                resolve({
                    error: null,
                    result: {
                        message: 'success',
                        data: {
                            job_list: getDataJobPost
                        }
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getListCandidate(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getListCandidate = await apply_job.findAll({
                    where: {
                        // job_provider_id: data.job_provider,
                        selection_path: data.body.selection_path,
                        job_post_id: data.body.job_post_id,
                        status_step: data.body.status_step
                    },
                    order: [['createdAt', 'asc']],
                    attributes: ['job_post_id', 'job_seeker_id', 'finaly_selection', 'createdAt'],
                })

                if (!getListCandidate && getListCandidate.length < 1) {
                    resolve({
                        error: null, result: {
                            message: 'success',
                            data: null
                        }
                    })
                } else {
                    let dataAll = []
                    // let arrAverage = []
                    // dataAll.push(count_candidate = getListCandidate.length)
                    for (let i = 0; i < getListCandidate.length; i++) {


                        const getCandidate = await users.findAll({
                            where: {
                                id: getListCandidate[i].dataValues.job_seeker_id
                            },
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
                            attributes: ['id', 'email', 'name', 'photo']
                        })

                        for (let x = 0; x < getCandidate.length; x++) {
                            let photo
                            const dataDocument = getCandidate[x]?.dataValues?.data_document

                            for (const property in dataDocument) {
                                photo = dataDocument[property]?.photo
                            }

                            const objCandidate = {
                                job_seeker_id: getCandidate[x]?.dataValues?.id,
                                photo: photo || null,
                                name: getCandidate[x]?.dataValues?.name,
                                bootcamp: getCandidate[x]?.dataValues?.data_job_seeker[x]?.bootcamp || null,
                                salary_expectation: getCandidate[x]?.dataValues?.data_job_seeker[x]?.salary_exspectation || null,
                                education: getCandidate[x]?.dataValues?.data_education,
                                finaly_selection: getCandidate[x]?.dataValues?.finaly_selection == 0 ? false : true,
                                created_at: moment(getListCandidate[i]?.dataValues?.createdAt).format('DD MMM YYYY HH:mm a'),
                                score: []
                            }


                            // get experience user
                            const getExperienceUser = await experience_job_seeker.findAll({
                                where: {
                                    job_seeker_id: getCandidate[x]?.dataValues?.id,
                                },
                                order: [['start_working', 'asc']]
                            })

                            let countExperience = 0

                            if (getExperienceUser && getExperienceUser.length > 0) {


                                for (let start = 0; start < getExperienceUser.length; start++) {
                                    // ambil startworking di index pertama
                                    const start = moment(getExperienceUser[0]?.dataValues?.start_working).format('YYYY')

                                    // ambil endworking di index terakhir
                                    const yearEnd = getExperienceUser[getExperienceUser?.length - 1].dataValues?.end_working ? moment(getExperienceUser[getExperienceUser.length - 1].dataValues.end_working).format('YYYY') : moment(new Date()).format('YYYY')

                                    // hitung selisi
                                    const selisi = yearEnd - start
                                    countExperience = selisi
                                }
                            }
                            objCandidate.experience = countExperience

                            // get list detail modul
                            const getDetailModul = await pretest_modul_detail_used.findAll({
                                where: {
                                    job_provider_id: data.job_provider_id,
                                    job_post_id: data.body.job_post_id
                                },
                                include: [
                                    {
                                        model: pretest_modul_detail, as: 'data_modul_detail',
                                        // where: { deletedAt: null },
                                        attributes: ['id', 'pretest_modul_id', 'type', 'title_test'],
                                    },
                                ],
                                attributes: ['id', 'pretest_modul_detail']
                            })
                            let arrAverage = []
                            for (let a = 0; a < getDetailModul.length; a++) {
                                const pretestModulId = getDetailModul[a]?.dataValues?.data_modul_detail?.pretest_modul_id;

                                let objDetailModul = {
                                    pretest_modul_detail_id: getDetailModul[a]?.dataValues?.pretest_modul_detail,
                                    modul_type: getDetailModul[a]?.dataValues?.data_modul_detail.type,
                                    title_test: getDetailModul[a]?.dataValues?.data_modul_detail.title_test,

                                }
                                // get score 
                                const getScore = await apply_job_score.findAll({
                                    where: {
                                        job_seeker_id: getCandidate[x]?.dataValues?.id,
                                        job_post_id: data.body.job_post_id,
                                        pretest_modul_detail_id: getDetailModul[a]?.dataValues?.pretest_modul_detail
                                    },
                                    attributes: ['score', 'duration']
                                })

                                getScore.forEach(valScore => {
                                    arrAverage.push(valScore?.score)
                                    objDetailModul.score = valScore.score
                                    objDetailModul.duration = valScore.duration
                                });


                                // console.log(objDetailModul);
                                objCandidate.score.push(objDetailModul)
                            }

                            if (arrAverage && arrAverage.length > 0) {
                                // avarage
                                const sum = arrAverage.reduce((accumulator, value) => accumulator + Number(value), 0);
                                // const average_total = Math.floor(sum / 3)
                                const average_total = Math.floor(sum / getDetailModul.length)
                                objCandidate.average_total = average_total
                            } else {
                                objCandidate.average_total = 0
                            }

                            // get link
                            const getLink = await link_result_inteview.findOne({
                                where: {
                                    job_post_id: data.body.job_post_id,
                                    job_seeker_id: getCandidate[x]?.dataValues?.id
                                },
                                attributes: ['url']
                            })
                            if (getLink) {
                                objCandidate.link_interview = getLink?.url
                            } else {
                                objCandidate.link_interview = null
                            }

                            // check sudah ada grade score
                            const checkGradeScore = await grade_selection_score.findOne({
                                where: {
                                    job_seeker_id: getCandidate[x]?.dataValues?.id,
                                    job_post_id: data.body.job_post_id,
                                }
                            })
                            if (checkGradeScore) {
                                objCandidate.grade_score = true
                            } else {
                                objCandidate.grade_score = false
                            }
                            dataAll.push(objCandidate)
                        }


                    }

                    resolve({
                        error: null, result: {
                            message: 'success',
                            data: {
                                count: getListCandidate.length,
                                job_post_id: data.body.job_post_id,
                                candidate_list: dataAll,
                            }
                        }
                    })
                }
            } catch (error) {
                reject(error)
            }
        })
    }

    static getDetailJobSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getUser = await users.findOne({
                    where: {
                        id: data.job_seeker_id
                    },
                    include: [
                        {
                            model: job_seeker, as: 'data_job_seeker',
                            attributes: ['id', 'place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'npwp_number', 'bpjskes', 'bpjstik', 'bank_account_number', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'work_position', 'salary_exspectation', 'bootcamp']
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
                if (!getUser) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }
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

    static getAnswerCandidateList(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get modul detail 
                const getModulDetail = await pretest_modul_detail.findByPk(data.pretest_modul_detail_id)
                if (!getModulDetail) {
                    return resolve({ error: true, result: { message: 'pretest modul detail id tidak valid' } })
                }

                let orderCluse = []
                if (getModulDetail.type === "Modul Live Recording") {
                    orderCluse = [['createdAt', 'asc']]
                }

                // get list question 
                const getQuestion = await freetest_question.findAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        deletedAt: null,
                    },
                    order: orderCluse
                })

                if (!getQuestion) {
                    return resolve({ error: true, result: { message: 'pertanyaan tidak ditemukan' } })
                }

                const dataAll = []
                // check type modul
                if (getModulDetail.type === "Modul Pilihan Ganda") {

                    // get score

                    const getScore = await apply_job_score.findOne({
                        where: {
                            job_seeker_id: data.job_seeker_id,
                            job_post_id: data?.job_post_id,
                            pretest_modul_detail_id: data.pretest_modul_detail_id,
                        }
                    })


                    let objChoiseQuestion = {
                        choise_question: [],
                        answer_user: []
                    }

                    let countTrue = 0
                    let countFalse = 0
                    // jika type modul pilihan ganda maka respose menyesuaikan untuk pilihan ganda
                    for (let i = 0; i < getQuestion.length; i++) {
                        const questionId = getQuestion[i].dataValues.id;
                        //get list opsi pilihan ganda
                        const getListChoiseQuestion = await freetest_multiple_choice_answer.findAll({
                            where: {
                                freetest_question_id: getQuestion[i].dataValues.id,
                                is_correction: "1",
                                // deletedAt: null
                            },
                            attributes: ['alphabet', 'text']
                        })

                        getListChoiseQuestion.forEach(vals => {
                            objChoiseQuestion.choise_question.push(vals)
                        });
                        // objChoiseQuestion.choise_question = getListChoiseQuestion
                        // get list answer question
                        const getAnswer = await apply_job_answer.findAll({
                            where: {
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                pretest_question_id: getQuestion[i].dataValues.id,
                                job_seeker_id: data.job_seeker_id,
                                job_post_id: data?.job_post_id
                            }
                        })

                        for (let x = 0; x < getAnswer.length; x++) {
                            const element = getAnswer[x];
                            const mergeOpsion = await freetest_multiple_choice_answer.findAll({
                                where: {
                                    freetest_question_id: getAnswer[x]?.dataValues.pretest_question_id,
                                    alphabet: getAnswer[x]?.dataValues.answer,
                                    is_correction: "1",
                                },
                                attributes: ['alphabet', 'text']
                            })
                            countTrue = mergeOpsion.length
                            countFalse = getQuestion?.length - countTrue
                            mergeOpsion.forEach(valuser => {
                                objChoiseQuestion.answer_user.push(valuser)
                            });
                            // objChoiseQuestion.answer_user = mergeOpsion
                        }
                    }
                    objChoiseQuestion.score = getScore.score || 0
                    objChoiseQuestion.count_true = `${countTrue} / ${getQuestion.length}`
                    objChoiseQuestion.count_false = `${countFalse} /  ${getQuestion.length}`
                    dataAll.push(objChoiseQuestion)
                } else {
                    for (let i = 0; i < getQuestion.length; i++) {

                        // get list answer question
                        const getAnswer = await apply_job_answer.findAll({
                            where: {
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                pretest_question_id: getQuestion[i].dataValues.id,
                                job_seeker_id: data.job_seeker_id,
                                job_post_id: data?.job_post_id
                            }
                        })

                        for (let x = 0; x < getAnswer.length; x++) {

                            const objAnsert = {
                                job_seeker_id: data.job_seeker_id,
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                apply_job_answer_id: getAnswer[x]?.dataValues.id,
                                question: getQuestion[i].dataValues.question,
                                answer: getAnswer[x]?.dataValues.answer ? getAnswer[x]?.dataValues.answer : getAnswer[x]?.dataValues.file,
                                score: getAnswer[x]?.dataValues.scoring ? getAnswer[x]?.dataValues.scoring : null,
                                is_file: getAnswer[x]?.dataValues.file ? true : false
                            }
                            dataAll.push(objAnsert)

                        }
                    }
                }

                resolve({ error: null, result: { message: 'success', data: { job_seeker_id: data.job_seeker_id, job_post_id: data.job_post_id, detail: dataAll } } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static downloadFileAnswe(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkFile = await apply_job_answer.findByPk(data?.apply_job_answer_id)

                if (!checkFile) return resolve({ error: true, result: { message: 'id tidak valid' } })
                if (!checkFile?.file) return resolve({ error: true, result: { message: 'file tidak ditemukan' } })
                const downloadFiles = await axios({
                    method: 'GET',
                    url: checkFile?.file,
                    responseType: 'stream'
                })


                resolve({ error: null, result: { buffer: downloadFiles, content_type: downloadFiles?.headers['content-type'] } })

            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static AdminGetAnswerCandidateList(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getModulDetail = await pretest_modul_detail.findByPk(data.pretest_modul_detail_id)
                if (!getModulDetail) {
                    return resolve({ error: true, result: { message: 'pretest modul detail id tidak valid' } })
                }

                // get list question 
                const getQuestion = await freetest_question.findAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        // deletedAt: null
                    }
                })

                if (!getQuestion) {
                    return resolve({ error: true, result: { message: 'pertanyaan tidak ditemukan' } })
                }

                const dataAll = []
                // check type modul
                if (getModulDetail.type === "Modul Pilihan Ganda") {
                    let objChoiseQuestion = {
                        choise_question: [],
                        answer_user: []
                    }
                    // jika type modul pilihan ganda maka respose menyesuaikan untuk pilihan ganda
                    for (let i = 0; i < getQuestion.length; i++) {
                        const questionId = getQuestion[i].dataValues.id;
                        //get list opsi pilihan ganda
                        const getListChoiseQuestion = await freetest_multiple_choice_answer.findAll({
                            where: {
                                freetest_question_id: getQuestion[i].dataValues.id,
                                is_correction: 'true',
                                // deletedAt: null
                            },
                            attributes: ['alphabet', 'text']
                        })

                        getListChoiseQuestion.forEach(vals => {
                            objChoiseQuestion.choise_question.push(vals)
                        });
                        // objChoiseQuestion.choise_question = getListChoiseQuestion
                        // get list answer question
                        const getAnswer = await apply_job_answer.findAll({
                            where: {
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                pretest_question_id: getQuestion[i].dataValues.id,
                                job_seeker_id: data.job_seeker_id
                            }
                        })

                        for (let x = 0; x < getAnswer.length; x++) {
                            const element = getAnswer[x];
                            const mergeOpsion = await freetest_multiple_choice_answer.findAll({
                                where: {
                                    freetest_question_id: getAnswer[x]?.dataValues.pretest_question_id,
                                    alphabet: getAnswer[x]?.dataValues.answer
                                },
                                attributes: ['alphabet', 'text']
                            })
                            mergeOpsion.forEach(valuser => {
                                objChoiseQuestion.answer_user.push(valuser)
                            });
                            // objChoiseQuestion.answer_user = mergeOpsion
                        }
                    }

                    dataAll.push(objChoiseQuestion)
                } else {
                    for (let i = 0; i < getQuestion.length; i++) {

                        // get list answer question
                        const getAnswer = await apply_job_answer.findAll({
                            where: {
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                pretest_question_id: getQuestion[i].dataValues.id,
                                job_seeker_id: data.job_seeker_id
                            }
                        })

                        for (let x = 0; x < getAnswer.length; x++) {

                            const objAnsert = {
                                job_seeker_id: data.job_seeker_id,
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                                apply_job_answer: getAnswer[x]?.dataValues.id,
                                question: getQuestion[i].dataValues.question,
                                answer: getAnswer[x]?.dataValues.answer ? getAnswer[x]?.dataValues.answer : getAnswer[x]?.dataValues.file,
                                score: getAnswer[x]?.dataValues.scoring ? getAnswer[x]?.dataValues.scoring : null
                            }
                            dataAll.push(objAnsert)

                        }
                    }
                }

                resolve({ error: null, result: { message: 'success', data: { job_seeker_id: data.job_seeker_id, job_post_id: data.job_post_id, detail: dataAll } } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static inputScoring(data) {
        return new Promise(async (resolve, reject) => {
            try {

                if (!data?.body?.score) return resolve({ error: true, result: { message: 'nilai tidak boleh kosong' } })
                if (data?.body?.score > 100) return resolve({ error: true, result: { message: 'nilai tidak boleh melebihi 100' } })
                const saveScore = await apply_job_answer.update({
                    scoring: data.body.score
                }, {
                    where: {
                        id: data.body.apply_job_answer,
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })

                if (!saveScore) {
                    return resolve({
                        error: true, result: {
                            message: 'input nilai gagal'
                        }
                    })
                }
                return resolve({
                    error: null, result: {
                        message: 'success'
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static FinishInputScoring(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // count question
                const { count, rows } = await freetest_question.findAndCountAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        deletedAt:null
                    }
                })

                if (!rows) {
                    return resolve({ error: true, result: { message: 'job_post_id invalid' } })
                }
                // console.log(count);
                // get answer user
                const getAnswer = await apply_job_answer.findAll({
                    where: {
                        job_post_id: data.body.job_post_id,
                        job_seeker_id: data.body.job_seeker_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id

                    }
                })

                if (!getAnswer) {
                    return resolve({ error: true, result: { message: 'job_post_id invalid' } })
                }

                if (getAnswer && getAnswer.length < 1) {
                    return resolve({ error: true, result: { message: 'belum ada jawaban' } })
                }


                const sum = getAnswer.reduce((accumulator, value) => accumulator + Number(value.scoring), 0);
                const average = sum / count
                console.log(average);

                // check average scring
                const checkData = await apply_job_score.findOne({
                    where: {
                        job_post_id: data.body.job_post_id,
                        job_seeker_id: data.body.job_seeker_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })

                if (!checkData) {
                    return resolve({ error: true, result: { message: 'job_post_id invalid' } })
                }
                if (checkData && checkData.length < 1) {
                    return resolve({ error: true, result: { message: 'job_seeker belum menyelesaian pretest' } })
                }

                // update average scring
                const updateEvarege = await checkData.update({
                    score: average
                })

                if (!updateEvarege) {
                    return resolve({ error: true, result: { message: 'update score gagal' } })
                }
                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static choiceCandidate(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const arrJobSeeker = data?.body?.job_seeker_id
                // cek kuota job post
                const checkKoutaCandidate = await job_post.findByPk(data.body.job_post_id, {
                    attributes: ['number_of_candidates']
                })
                if (!checkKoutaCandidate) {
                    return resolve({ error: true, result: { message: 'id job post invalid' } })
                }
                let status_step
                let statusFinaly

                if (data.body.status_step == "done") {
                    if (arrJobSeeker.length > checkKoutaCandidate.number_of_candidates) {
                        return resolve({ error: true, result: { message: `hanya dapat memilih ${checkKoutaCandidate.number_of_candidates} candidate` } })
                    }

                    // get data tahap 5 selain user yang di pilih
                    const getNotChoise = await apply_job.findAll({
                        where: {
                            job_post_id: data.body.job_post_id,
                            status_step: "tahap 5",
                            job_seeker_id: {
                                [Sequelize.Op.notIn]: arrJobSeeker
                            }
                        }
                    })

                    if (getNotChoise && getNotChoise.length > 0) {
                        for (let a = 0; a < getNotChoise.length; a++) {
                            const element = getNotChoise[a].dataValues.job_seeker_id;

                            // downgrade
                            const updateDownStatusStep = await apply_job.update({
                                status_step: "tahap 4"
                            }, {
                                where: {
                                    job_post_id: data.body.job_post_id,
                                    job_seeker_id: getNotChoise[a].dataValues.job_seeker_id
                                }
                            })

                        }
                    }
                    status_step = "tahap 5"
                    statusFinaly = 1
                } else {
                    status_step = data.body.status_step
                    statusFinaly = 0
                }

                // check apakah masih ada batch schedule yang masih aktif/belum di proses
                const checkBatch = await apply_job_schedule.findOne({
                    where: { job_post_id: data.body.job_post_id, status: 'Active' },
                })
                if (data.body.status_step == "tahap 3" && checkBatch) return resolve({ error: true, result: { message: "data belum bisa diproses karena masih ada jadwal (tahap 3) yang belum diselesaikan" } })

                let msgResponse
                for (let i = 0; i < arrJobSeeker.length; i++) {

                    const getListCandidate = await apply_job.findAll({
                        where: {
                            job_seeker_id: arrJobSeeker[i],
                            job_post_id: data.body.job_post_id
                        }
                    })

                    if (getListCandidate) {
                        const updateStatusStep = await apply_job.update({
                            status_step: status_step,
                            finaly_selection: statusFinaly
                        }, {
                            where: {
                                job_post_id: data.body.job_post_id,
                                job_seeker_id: arrJobSeeker[i]
                            }
                        })
                        msgResponse = updateStatusStep ? true : false
                    }


                    // non active kan batch schedule agar bisa membuat batch baru
                    if (data.body.status_step === "tahap 4") {
                        const getScheduleAcitive = await apply_job_schedule.findOne({
                            where: { job_post_id: data.body.job_post_id, status: 'Active' },
                        })

                        if (getScheduleAcitive) {
                            await getScheduleAcitive.update({
                                status: 'Unactive'
                            })
                        }

                    }



                }

                if (msgResponse === false) {
                    return resolve({ error: true, result: { message: 'update gagal' } })
                } else {
                    return resolve({ error: null, result: { message: 'success', data: { job_post_id: data.body.job_post_id } } })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static scheduling(data) {
        return new Promise(async (resolve, reject) => {
            try {
                var btnbBlasting
                var btnSaveSchedule
                var btnnext
                let dates = []
                let arrPickSchedule = []
                let links
                let startDate
                let endDate

                const firstDayOfMonth = dayjs(`${data.year}-${data.month}-01`); // Tanggal pertama dalam bulan yang diberikan
                const daysInMonth = firstDayOfMonth.daysInMonth(); // Mendapatkan jumlah hari dalam bulan tersebut
                // get schedule active
                const getScheduleAciteve = await apply_job_schedule.findOne({
                    where: { job_post_id: data.job_post_id, status: 'Active' },
                    attributes: ['id', 'link', 'start_date', 'end_date', 'status']
                })


                if (!getScheduleAciteve) {
                    for (let day = 1; day <= daysInMonth; day++) {
                        const currentDate = dayjs(`${data.year}-${data.month}-${day}`);
                        const dateFormatted = currentDate.format('YYYY-MM-DD'); // Format tanggal 'YYYY-MM-DD'
                        const dayOfWeek = currentDate.format('dddd'); // Mendapatkan nama hari

                        const objDate = {
                            day: dayOfWeek,
                            date: dateFormatted,
                        }


                        dates.push(objDate)
                    }
                    var getCandidate = await apply_job.findAll(
                        {
                            where: {
                                job_post_id: data.job_post_id,
                                status_step: "tahap 3"
                            },
                            attributes: ['job_seeker_id']
                        })
                    if (getCandidate.length > 0) {
                        for (let x = 0; x < getCandidate.length; x++) {
                            const element = getCandidate[x];
                            console.log(element);
                            const objPickSchedule = {
                                date: null,
                                time: null,
                            }
                            // get user
                            // const getPickCandidate = await users.findByPk(getScheduleDetail[z]?.job_seeker_id)
                            objPickSchedule.candidate = null
                            arrPickSchedule.push(objPickSchedule)
                        }
                    }
                    btnbBlasting = "disabled"
                    btnSaveSchedule = "enabled"
                    btnnext = "disabled"

                    // return resolve({ error: true, result: { message: 'job_post_id tidak valid' } })
                } else {
                    links = getScheduleAciteve.link
                    startDate = moment(getScheduleAciteve?.start_date).format('YYYY-MM-DD')
                    endDate = moment(getScheduleAciteve?.end_date).format('YYYY-MM-DD')
                    btnSaveSchedule = "disabled"
                    // get detail schedule
                    const getScheduleDetail = await apply_job_schedule_detail.findAll({
                        where: {
                            apply_job_schedule_id: getScheduleAciteve?.id
                        },
                        attributes: ['id', 'date', 'time', 'is_used', 'apply_job_schedule_id', 'job_seeker_id']
                    })
                    if (!getScheduleDetail) {
                        return resolve({ error: true, result: { message: 'job_post_id tidak valid' } })
                    }

                    let arrSchedule = []
                    const rowCount = getScheduleDetail?.length
                    let isUsed = 0
                    getScheduleDetail.forEach(valSchedule => {
                        const checkIsUser = getScheduleDetail.filter((valFilter) => valFilter.is_used === "true")

                        if (checkIsUser.length > 0) {
                            isUsed = checkIsUser.length
                        }
                        arrSchedule.push(valSchedule)
                    });


                    // chekc jika schedule kuota full
                    if (isUsed === rowCount && getScheduleAciteve.status === 'Active') {
                        btnbBlasting = "enabled"
                        btnnext = "enabled"
                    } else {
                        btnbBlasting = "disabled"
                        btnnext = "disabled"
                    }



                    // master_data.list_date = date
                    for (let day = 1; day <= daysInMonth; day++) {
                        const currentDate = dayjs(`${data.year}-${data.month}-${day}`);
                        const dateFormatted = currentDate.format('YYYY-MM-DD'); // Format tanggal 'YYYY-MM-DD'
                        const dayOfWeek = currentDate.format('dddd'); // Mendapatkan nama hari

                        const objDate = {
                            day: dayOfWeek,
                            date: dateFormatted,
                        }
                        if (arrSchedule?.length > 0) {
                            for (let b = 0; b < arrSchedule?.length; b++) {
                                if (moment(arrSchedule[b].date).format('YYYY-MM-DD') === dateFormatted) {


                                    var objJobSeeker = {}
                                    // get users
                                    const getUsers = await users.findAll({
                                        where: {
                                            id: arrSchedule[b]?.job_seeker_id
                                        }
                                    })
                                    // console.log(arrSchedule[b]);
                                    if (getUsers.length > 0) {
                                        getUsers.forEach(valJobSeeker => {
                                            objJobSeeker.job_seeker_id = valJobSeeker.id
                                            objJobSeeker.name = valJobSeeker.name
                                        });
                                    } else {
                                        objJobSeeker.job_seeker_id = null
                                        objJobSeeker.name = null
                                    }

                                    objDate.is_active = 'active'
                                    objDate.time = arrSchedule[b]?.time
                                    objDate.job_seeker = objJobSeeker

                                    break
                                } else {
                                    objDate.is_active = 'unactive'
                                    objDate.time = null
                                    objDate.job_seeker = null
                                }
                            }
                            dates.push(objDate)
                        }
                    }
                    if (!dates) {
                        return resolve({ error: true, result: { message: "tanggal error" } })
                    }

                    // get list schedule in pick


                    for (let z = 0; z < getScheduleDetail.length; z++) {
                        const element = getScheduleDetail[z];
                        const objPickSchedule = {
                            date: getScheduleDetail[z]?.date ? moment(getScheduleDetail[z]?.date).format("YYYY-MM-DD") : null,
                            time: getScheduleDetail[z]?.time ? getScheduleDetail[z]?.time : null,
                        }
                        // get user
                        const getPickCandidate = await users.findByPk(getScheduleDetail[z]?.job_seeker_id)
                        objPickSchedule.job_seeker_id = getPickCandidate?.id ? getPickCandidate?.id : null
                        objPickSchedule.candidate_name = getPickCandidate?.name ? getPickCandidate?.name : null
                        arrPickSchedule.push(objPickSchedule)
                    }
                }




                resolve({
                    error: null, result: {
                        message: "success",
                        data: {
                            job_post_id: data.job_post_id,
                            btn_blasting: btnbBlasting,
                            btn_save_schedule: btnSaveSchedule,
                            link_meet: links,
                            start_date: startDate,
                            end_date: endDate,
                            btn_next: btnnext,
                            calender: dates,
                            user_list: arrPickSchedule ? arrPickSchedule : null
                        }
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static saveSchedule(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkJobPostId = await job_post.findByPk(data.body.job_post_id)

                if (!checkJobPostId) return resolve({ error: true, result: { message: 'job post id tidak valid' } })

                const payloadSend = {
                    id: nanoid(),
                    job_post_id: data.body.job_post_id,
                    start_date: data.body.start_date,
                    end_date: data.body.end_date,
                    link: data.body.link,
                    status: 'Active'
                }
                // save to apply_job_schedule
                const saveSchedule = await apply_job_schedule.create(payloadSend)
                if (!saveSchedule) {
                    return resolve({ error: true, result: { message: 'save gagal' } })
                }

                const cadidate = data?.body?.candidate
                // update tahap selection job seeker
                if (cadidate && cadidate.length > 0) {
                    for (let a = 0; a < cadidate.length; a++) {
                        const payloadSendNotif = {
                            recipent_id: cadidate[a].toString(),
                            sender_id: null,
                            type_user: "jobseeker",
                            title: `Jadwal Tes Wawancara`,
                            content: `Silahkan Pilih Jadwal Tes Wawancara  di posisi ${checkJobPostId?.job_title} Pada Menu "Schedule"`,
                            date: null,
                            is_read: "false"
                        }

                        // create notifi activity 
                        await notificationHelper.notifActivity({ payload: payloadSendNotif })
                        //         const element = cadidate[a];
                        //         console.log(element);
                        //         const updateStepSelection = await apply_job.update(
                        //             {
                        //                 status_step: "tahap 4"
                        //             }, {
                        //             where: {
                        //                 job_seeker_id: cadidate[a].job_seeker_id,
                        //                 job_post_id: data.body.job_post_id,
                        //             }
                        //         })
                    }
                }

                let msgResponse = false
                // save detail schedule
                const schedule = data.body.schedule
                for (let i = 0; i < schedule.length; i++) {
                    const payloadSendDetail = {
                        id: nanoid(),
                        apply_job_schedule_id: payloadSend.id,
                        date: schedule[i].date ? moment(schedule[i].date).format('YYYY-MM-DD h:mm:ss') : null,
                        time: schedule[i].time,
                        job_seeker_id: null,
                        is_used: 'false'
                    }

                    const saveScheduleDetail = await apply_job_schedule_detail.create(payloadSendDetail)
                    if (!saveScheduleDetail) {
                        msgResponse = false
                    }
                    msgResponse = true

                }

                if (msgResponse) {
                    resolve({
                        error: null, result: {
                            message: 'success'
                        }
                    })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getGrade(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // save grade default to grade_selection
                const getDefault = await grade_default.findAll({
                    where: {
                        deletedAt: null
                    },
                    attributes: ['category_id', 'name']
                })

                //    check apalah sudah ada di table grade_selection
                const checkData = await grade_selection.findOne({
                    where: {
                        job_post_id: data.job_post_id
                    }
                })

                // jika tidak ada maka save 
                if (!checkData) {
                    for (let x = 0; x < getDefault.length; x++) {
                        const element = getDefault[x];
                        const payloadSend = {
                            id: nanoid(),
                            job_post_id: data.job_post_id,
                            category_id: getDefault[x]?.category_id,
                            grade_name: getDefault[x]?.name,
                            status: 'unactive'
                        }
                        const setGradeDefault = await grade_selection.create(payloadSend)
                    }
                }

                const getCategory = await master_category.findAll({
                    where: {
                        type: 'grade'
                    },
                    attributes: ['id', 'category_name'],
                    order: [['createdAt', 'asc']],
                })
                if (!getCategory) {
                    return resolve({ error: true, result: { message: 'category tidak ditemukan' } })
                }

                let dataAll = []
                let setting_grade
                let countActive = 0;
                for (let i = 0; i < getCategory.length; i++) {
                    const whereClause = {
                        job_post_id: data.job_post_id,
                        category_id: getCategory[i]?.id,
                    }
                    if (data?.status) {
                        whereClause.status = data?.status
                    }
                    // get gradelist 
                    const getGradeList = await grade_selection.findAll({
                        where: whereClause,
                        attributes: ['id', 'grade_name', 'status'],
                        order: [['createdAt', 'asc']]
                    })


                    // cek apakah sdah pernah set grade
                    for (const valGrade of getGradeList) {
                        if (valGrade.status === 'active') {
                            countActive++;
                        }
                    }

                    const objData = {
                        ...getCategory[i].dataValues,
                        // ?  grade: getGradeList,
                        grade: getGradeList.map(gradeItem => {
                            const isDefault = getDefault.some(valDefault => valDefault.name === gradeItem.grade_name);
                            return {
                                ...gradeItem.dataValues,
                                desc: isDefault ? "default" : "addition"
                            };
                        }),
                    }


                    dataAll.push(objData)
                }

                // check apakah sudah pernah input nilai
                const countGradingByCandidate = await grade_selection_score.findOne({
                    where: {
                        job_post_id: data?.job_post_id
                    }
                })

                if (countGradingByCandidate) {
                    setting_grade = true
                } else {
                    setting_grade = false
                }

                // get username 
                if (data.job_seeker_id) {
                    var getUser = await users.findByPk(data.job_seeker_id, {
                        attributes: ['id', 'name']
                    })
                }
                console.log(getUser);
                resolve({ error: null, result: { message: 'success', data: { job_seeker: data?.job_seeker_id ? getUser : null, job_post_id: data.job_post_id, grade_list: dataAll, setting_grade: setting_grade } } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static abstainJobSeeker(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getDataApply = await apply_job.findOne({ where: { job_post_id: data.job_post_id, job_seeker_id: data.job_seeker_id } })
                if (!getDataApply) {
                    return resolve({ error: true, result: { message: 'data tidak valid' } })
                }

                const updateStep = await getDataApply.update({
                    status_step: 'tahap 2'
                })

                if (!updateStep) {
                    return resolve({ error: true, result: { message: 'proses abstain gagal' } })
                }
                resolve({ error: null, result: { message: 'success' } })
                console.log(getDataApply);
            } catch (error) {
                reject(error)
            }
        })
    }

    static saveGrade(data) {
        return new Promise(async (resolve, reject) => {
            try {
                if (data.body?.data) {
                    const dataBody = data.body?.data
                    let msgResponse

                    let countGradeActive = 0
                    const checkAllActive = await dataBody.filter(async (valDetail) => {
                        await valDetail.grade_list.filter((valGradeList) => {

                            if (valGradeList?.status === 'active') {
                                countGradeActive += 1
                            }
                        })
                    })


                    if (countGradeActive < 1) return resolve({ error: true, result: { message: 'minimal ada 1 grade yang dipilih' } })


                    // check apakah sudah pernah set grade by job_post_id
                    const checkData = await grade_selection.findAll({
                        where: {
                            job_post_id: data.job_post_id,
                        }
                    })

                    if (checkData && checkData.length > 0) {
                        const deleteRowOld = await grade_selection.destroy({
                            where: {
                                job_post_id: data.job_post_id,
                            }
                        })
                    }



                    for (let i = 0; i < dataBody.length; i++) {
                        const category_id = dataBody[i]?.category_id;
                        const gradeList = dataBody[i]?.grade_list
                        for (let x = 0; x < gradeList.length; x++) {
                            if (gradeList[x]?.grade_name != null && gradeList[x]?.status != null) {

                                // update status grade default
                                const checkGradeDefault = await grade_selection.findOne({ where: { grade_name: gradeList[x]?.grade_name, job_post_id: data.job_post_id, } })
                                if (checkGradeDefault) {
                                    const updateStatusGrade = await checkGradeDefault.update({ status: gradeList[x]?.status })
                                    if (updateStatusGrade) {
                                        msgResponse = true
                                    } else {
                                        msgResponse = false
                                    }
                                } else {
                                    const payoadSend = {
                                        id: nanoid(),
                                        job_post_id: data.job_post_id,
                                        category_id: category_id,
                                        grade_name: gradeList[x]?.grade_name,
                                        status: gradeList[x]?.status
                                    }

                                    const saveGradeSelection = await grade_selection.create(payoadSend)
                                    if (saveGradeSelection) {
                                        msgResponse = true
                                    } else {
                                        msgResponse = false
                                    }
                                }
                            }
                        }
                    }

                    if (msgResponse) {
                        return resolve({ error: null, result: { message: 'success' } })
                    } else {
                        return resolve({ error: true, result: { message: 'gagal save' } })
                    }
                } else {
                    return resolve({ error: null, result: { message: 'success' } })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static blastingSchedule(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getSchedule = await apply_job_schedule.findOne({
                    where: {
                        job_post_id: data.job_post_id,
                        status: 'Active'
                    },
                    attributes: ['id', 'link']
                })
                if (!getSchedule) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                let scheduleData
                let status
                if (data?.body?.schedule) {
                    scheduleData = moment(data.schedule).format('YYYY-MM-DD')
                    status = "unactive"
                } else {
                    scheduleData = null
                    status = "active"
                }

                const candidate = data?.body?.candidate
                let msgResponse
                if (candidate && candidate.length > 0) {
                    for (let i = 0; i < candidate.length; i++) {
                        const getDetailSchedule = await apply_job_schedule_detail.findAll({
                            where: {
                                apply_job_schedule_id: getSchedule?.id,
                                job_seeker_id: candidate[i]?.job_seeker_id
                            },
                            attributes: ['date', 'time', 'job_seeker_id']
                        })

                        // looping untuk ambil jadwal
                        for (let a = 0; a < getDetailSchedule.length; a++) {

                            const mainText = `${moment(getDetailSchedule[a].date).format('YYYY-MM-DD')} - ${getDetailSchedule[a].time}, link interview : ${getSchedule?.link}`
                            const payloadSendRoomMessage = {
                                type_user: 'job seeker',
                                job_provider_id: data.job_provider_id,
                                sender_id: data.sender_id,
                                recipent_id: getDetailSchedule[a].job_seeker_id,
                                title: data.body.title,
                                schedule: scheduleData,
                                status: status
                            }


                            // save to room message
                            const saveRoomMessage = await room_message.create(payloadSendRoomMessage)


                            if (!saveRoomMessage) {
                                return msgResponse = false
                            }
                            console.log(saveRoomMessage.id);
                            const payloadSendDetailMessage = {
                                room_message_id: saveRoomMessage.id,
                                sender_id: data.sender_id,
                                opening_text: data.body.opening_text,
                                main_text: mainText,
                                closing_text: data.body.closing_text,
                                is_read: "false"
                            }

                            // save to detail message
                            const saveDetailMessage = await detail_message.create(payloadSendDetailMessage)

                            if (!saveDetailMessage) {
                                return msgResponse = false
                            }
                            msgResponse = true

                        }


                    }
                }

                if (msgResponse) {
                    resolve({ error: null, result: { message: 'success' } })
                } else {
                    resolve({ error: null, result: { message: 'blasting gagal' } })
                }

            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static saveLink(data) {
        return new Promise(async (resolve, reject) => {
            try {


                const checkData = await link_result_inteview.findOne({
                    where: {
                        job_post_id: data.job_post_id,
                        job_seeker_id: data.body.job_seeker_id,
                    }
                })

                let msgResponse = false
                if (checkData) {
                    // update
                    const updateLink = await checkData.update({ url: data.body.url })
                    if (!updateLink) {
                        return msgResponse = false
                    }
                    msgResponse = true
                } else {
                    // create new

                    const payload = {
                        id: nanoid(),
                        job_post_id: data.job_post_id,
                        job_seeker_id: data.body.job_seeker_id,
                        url: data.body.url
                    }

                    // save link
                    const saveLink = await link_result_inteview.create(payload)
                    if (!saveLink) {
                        return msgResponse = false
                    }
                    msgResponse = true
                }

                if (msgResponse) {
                    resolve({ error: null, result: { message: 'success' } })
                } else {
                    resolve({ error: true, result: { message: 'save link gagal' } })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static saveGradeScore(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const body = data?.body?.data

                // get grade selection 
                const getGradeSelection = await grade_selection.findAll({ where: { job_post_id: data.job_post_id, status: 'active' } })
                if (getGradeSelection.length < 1) {
                    return resolve({ error: true, result: { message: 'id job post tidak valid' } })
                }



                // jika ada ada yang belum di isi
                if (getGradeSelection.length != body.length) {
                    return resolve({ error: true, result: { message: 'semua data wajib di isi' } })
                }


                // save to grade_selection_score
                for (let i = 0; i < body.length; i++) {
                    const element = body[i];
                    const payloadSend = {
                        id: nanoid(),
                        job_post_id: data.job_post_id,
                        job_seeker_id: data.job_seeker_id,
                        grade_selection_id: body[i].grade_selection_id,
                        score: body[i].score,
                    }

                    const saveGradeScore = await grade_selection_score.create(payloadSend)
                    if (!saveGradeScore) {
                        return resolve({ error: true, result: { message: 'save grade score gagal' } })
                    }
                }

                // save to quantitaive score
                const payloadSendQuantitativeScore = {
                    id: nanoid(),
                    job_post_id: data.job_post_id,
                    job_seeker_id: data.job_seeker_id,
                    quantitative_score: data.body.quantitative_score,
                    notes: data.body.notes
                }


                const saveQuantitative = await quantitative_score.create(payloadSendQuantitativeScore)

                if (!saveQuantitative) {
                    return resolve({ error: true, result: { message: 'save quantitative gagal' } })
                }
                // 

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getGradeScore(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get grade selection 
                const getGradeSelection = await grade_selection.findAll({ where: { job_post_id: data.job_post_id, status: 'active' } })
                if (getGradeSelection.length < 1) {
                    return resolve({ error: true, result: { message: 'id job post tidak valid' } })
                }
                // get category
                const getCategory = await master_category.findAll({
                    where: {
                        type: 'grade'
                    },
                    attributes: ['id', 'category_name'],
                    order: [['createdAt', 'asc']],
                })

                let dataAll = []
                let dataFix = []
                for (let a = 0; a < getCategory.length; a++) {
                    const gradeId = getCategory[a].id;
                    const getIdGradeByCategory = getGradeSelection.filter((val) => val.category_id == getCategory[a].id)
                    var objData = {
                        category_id: getCategory[a].id,
                        category_name: getCategory[a].category_name,
                        grade: []
                    }

                    for (let b = 0; b < getIdGradeByCategory.length; b++) {
                        const getGradeScore = await grade_selection_score.findOne({ where: { grade_selection_id: getIdGradeByCategory[b].id } })
                        const objScore = {
                            grade_selection_id: getGradeScore?.grade_selection_id,
                            score: getGradeScore?.score,
                        }
                        // console.log(objScore, 'asdad');
                        objData.grade.push(objScore)
                    }
                    dataAll.push(objData)
                }

                for (let c = 0; c < dataAll.length; c++) {
                    const payloadSendss = {
                        category_name: dataAll[c].category_name,

                    }
                    const grade = dataAll[c].grade
                    if (dataAll[c].grade) {
                        const sum = grade.reduce((accumulator, value) => accumulator + Number(value.score), 0);
                        payloadSendss.score = Math.floor(sum / grade.length)

                    }
                    dataFix.push(payloadSendss)
                }

                // average dari jumlah category
                if (dataFix.length > 0) {
                    const sums = dataFix.reduce((accumulator, value) => accumulator + Number(value?.score ? value?.score : 0), 0);
                    var average_total = Math.floor(sums / getCategory.length)
                }

                // get quantitative score 
                const getQuantitativeScore = await quantitative_score.findOne({
                    where: {
                        job_post_id: data.job_post_id,
                        job_seeker_id: data.job_seeker_id,
                    },
                    attributes: ['quantitative_score', 'notes']
                })

                if (!getQuantitativeScore) {
                    return resolve({ error: true, result: { message: 'quantitatif score tidak ditemukan' } })
                }

                // count total score
                const sumsTotal = Number(average_total) + Number(getQuantitativeScore?.quantitative_score)
                const totalScore = Math.floor(sumsTotal / 2)


                resolve({ error: null, result: { message: 'success', data: { category_list: dataFix, average_total: average_total ? average_total : null, total: getQuantitativeScore?.quantitative_score ? getQuantitativeScore?.quantitative_score : null, total_score: totalScore, notes: getQuantitativeScore.notes } } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static finishSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get detail job post
                const getDetailJobPost = await job_post.findByPk(data.job_post_id, {
                    attributes: ['job_provider_id', 'job_level_id', 'job_specialist_id', 'job_type', 'job_title']
                })
                if (!getDetailJobPost) {
                    return resolve({ error: true, result: { message: 'id job post tidak valid' } })
                }


                //Seekerby job provider
                const { count, rows } = await employee.findAndCountAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_active: 'active'
                    }
                })

                // get data job provider
                const getCompanyName = await job_provider.findByPk(data.job_provider_id, { attributes: ['name'] })

                const body = data.body.data
                let msgResponse
                if (body && body.length > 0) {
                    for (let i = 0; i < body.length; i++) {

                        // update status selectio menjadi done
                        const checkSeekerinDataApply = await apply_job.findOne({
                            where: {
                                job_seeker_id: body[i].job_seeker_id,
                                job_post_id: data?.job_post_id,
                                status_step: "tahap 5"
                            }
                        })

                        if (checkSeekerinDataApply) {
                            await checkSeekerinDataApply.update({
                                status_step: "done"
                            })
                        }

                        const plus = 1 + i
                        const payloadSend = {
                            id: nanoid(),
                            registration_number_employees: `${moment(new Date()).format('YYMM')}${String(count + plus).padStart(5, '0')}`,
                            job_provider_id: data.job_provider_id,
                            job_seeker_id: body[i].job_seeker_id,
                            job_level_id: getDetailJobPost.job_level_id,
                            job_specialist_id: getDetailJobPost.job_specialist_id,
                            employee_type: getDetailJobPost.job_type,
                            salary: body[i].salary,
                            start_date: moment(body[i].start_date).format('YYYY-MM-DD'),
                            end_date: moment(body[i].end_date).format('YYYY-MM-DD'),
                            selection_type: "selection",
                            new_hiring: "true",
                            is_active: "active",
                            job_post_id: data?.job_post_id,
                            ptkp_status: null,
                            company_registration_number: null
                        }

                        // save data employ
                        const saveEmloyee = await employee.create(payloadSend)


                        // data send notif
                        const payloadSendNotif = {
                            recipent_id: payloadSend?.id,
                            sender_id: null,
                            type_user: "jobseeker",
                            title: `Yeay, Selamat...!!!`,
                            content: `Anda Lolos Seleksi Sebagai ${getDetailJobPost.job_title} di ${getCompanyName.name}`,
                            date: null,
                            is_read: "false"
                        }

                        // create notifi activity 
                        await notificationHelper.notifActivity({ payload: payloadSendNotif })


                        if (saveEmloyee) {
                            msgResponse = true
                        } else {
                            msgResponse = false
                        }

                    }

                }

                if (msgResponse) {
                    return resolve({ error: null, result: { message: 'success' } })
                } else {
                    return resolve({ error: true, result: { message: 'crate gagal' } })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static templateNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // header untuk lembar kerja pertama (bulanan)
                var valColumn = [
                    [
                        'no',
                        'nama',
                        'tempat_lahir',
                        'tanggal_lahir',
                        'email',
                        'url_linkedin',
                        'nomor_hp',
                        'nama_kontak_darurat',
                        'hubungan_dengan_kontak_darurat',
                        'nomor_kontak_darurat',
                        'jenis_kelamin',
                        'status_pernikahan',
                        'alamat_domisili',
                        'alamat_sesuai_ktp',
                        'status_ptkp',
                        'nik_ktp',
                        'npwp',
                        'nomor_bpjs',
                        'nomor_bpjstk',
                        'nomor_rekening',
                        'nama_rekening',
                        'nama_bank',
                        'nik_perusahaan',
                        'ruang_lingkup_pekerjaan',
                        'THP',
                        'tanggal_awal_kontrak',
                        'tanggal_akhir_kontrak',
                        'jumlah_kontrak_dalam_tahun',
                        'jumlah_kontrak_dalam_bulan',
                        'role_pengalaman_1',
                        'nama_perusahaan_pengalaman_1',
                        'jenis_kontrak_pengalaman_1',
                        'tanggal_masuk_pengalaman_1',
                        'tanggal_keluar_pengalaman_1',
                        'lokasi_kerja_pengalaman_1',
                        'role_pengalaman_2',
                        'nama_perusahaan_pengalaman_2',
                        'jenis_kontrak_pengalaman_2',
                        'tanggal_masuk_pengalaman_2',
                        'tanggal_keluar_pengalaman_2',
                        'lokasi_kerja_pengalaman_2',
                        'role_pengalaman_3',
                        'nama_perusahaan_pengalaman_3',
                        'jenis_kontrak_pengalaman_3',
                        'tanggal_masuk_pengalaman_3',
                        'tanggal_keluar_pengalaman_3',
                        'lokasi_kerja_pengalaman_3',
                        'role_pengalaman_4',
                        'nama_perusahaan_pengalaman_4',
                        'jenis_kontrak_pengalaman_4',
                        'tanggal_masuk_pengalaman_4',
                        'tanggal_keluar_pengalaman_4',
                        'lokasi_kerja_pengalaman_4',
                        'role_pengalaman_5',
                        'nama_perusahaan_pengalaman_5',
                        'jenis_kontrak_pengalaman_5',
                        'tanggal_masuk_pengalaman_5',
                        'tanggal_keluar_pengalaman_5',
                        'lokasi_kerja_pengalaman_5',
                        'nama_institusi_pendidikan_1',
                        'jenjang_pendidikan_1',
                        'jurusan_pendidikan_1',
                        'tanggal_masuk_pendidikan_1',
                        'tanggal_keluar_pendidikan_1',
                        'nilai_pendidikan_1',
                        'jenjang_pendidikan_2',
                        'jurusan_pendidikan_2',
                        'tanggal_masuk_pendidikan_2',
                        'tanggal_keluar_pendidikan_2',
                        'nilai_pendidikan_2',
                        'jenjang_pendidikan_3',
                        'jurusan_pendidikan_3',
                        'tanggal_masuk_pendidikan_3',
                        'tanggal_keluar_pendidikan_3',
                        'nilai_pendidikan_3',
                        'nama_sertifikat_1',
                        'lembaga_sertifikat_1',
                        'nilai_sertifikat_1',
                        'tahun_sertifikat_1',
                        'nama_sertifikat_2',
                        'lembaga_sertifikat_2',
                        'nilai_sertifikat_2',
                        'tahun_sertifikat_2',
                        'nama_sertifikat_3',
                        'lembaga_sertifikat_3',
                        'nilai_sertifikat_3',
                        'tahun_sertifikat_3',
                        'nama_sertifikat_4',
                        'lembaga_sertifikat_4',
                        'nilai_sertifikat_4',
                        'tahun_sertifikat_4',
                        'nama_sertifikat_5',
                        'lembaga_sertifikat_5',
                        'nilai_sertifikat_5',
                        'tahun_sertifikat_5',
                    ],
                ]
                var valColumn2 = [
                    [
                        'no',
                        'nama',
                        'tempat_lahir',
                        'tanggal_lahir',
                        'email',
                        'url_linkedin',
                        'nomor_hp',
                        'nama_kontak_darurat',
                        'hubungan_dengan_kontak_darurat',
                        'nomor_kontak_darurat',
                        'jenis_kelamin',
                        'status_pernikahan',
                        'alamat_domisili',
                        'alamat_sesuai_ktp',
                        'status_ptkp',
                        'nik_ktp',
                        'npwp',
                        'nomor_bpjs',
                        'nomor_bpjstk',
                        'nomor_rekening',
                        'nama_rekening',
                        'nama_bank',
                        'nik_perusahaan',
                        'ruang_lingkup_pekerjaan',
                        'THP',
                        'tanggal_awal_kontrak',
                        'tanggal_akhir_kontrak',
                        'jumlah_kontrak_dalam_tahun',
                        'jumlah_kontrak_dalam_bulan',
                        'role_pengalaman_1',
                        'nama_perusahaan_pengalaman_1',
                        'jenis_kontrak_pengalaman_1',
                        'tanggal_masuk_pengalaman_1',
                        'tanggal_keluar_pengalaman_1',
                        'lokasi_kerja_pengalaman_1',
                        'role_pengalaman_2',
                        'nama_perusahaan_pengalaman_2',
                        'jenis_kontrak_pengalaman_2',
                        'tanggal_masuk_pengalaman_2',
                        'tanggal_keluar_pengalaman_2',
                        'lokasi_kerja_pengalaman_2',
                        'role_pengalaman_3',
                        'nama_perusahaan_pengalaman_3',
                        'jenis_kontrak_pengalaman_3',
                        'tanggal_masuk_pengalaman_3',
                        'tanggal_keluar_pengalaman_3',
                        'lokasi_kerja_pengalaman_3',
                        'role_pengalaman_4',
                        'nama_perusahaan_pengalaman_4',
                        'jenis_kontrak_pengalaman_4',
                        'tanggal_masuk_pengalaman_4',
                        'tanggal_keluar_pengalaman_4',
                        'lokasi_kerja_pengalaman_4',
                        'role_pengalaman_5',
                        'nama_perusahaan_pengalaman_5',
                        'jenis_kontrak_pengalaman_5',
                        'tanggal_masuk_pengalaman_5',
                        'tanggal_keluar_pengalaman_5',
                        'lokasi_kerja_pengalaman_5',
                        'nama_institusi_pendidikan_1',
                        'jenjang_pendidikan_1',
                        'jurusan_pendidikan_1',
                        'tanggal_masuk_pendidikan_1',
                        'tanggal_keluar_pendidikan_1',
                        'nilai_pendidikan_1',
                        'nama_institusi_pendidikan_2',
                        'jenjang_pendidikan_2',
                        'jurusan_pendidikan_2',
                        'tanggal_masuk_pendidikan_2',
                        'tanggal_keluar_pendidikan_2',
                        'nilai_pendidikan_2',
                        'nama_institusi_pendidikan_3',
                        'jenjang_pendidikan_3',
                        'jurusan_pendidikan_3',
                        'tanggal_masuk_pendidikan_3',
                        'tanggal_keluar_pendidikan_3',
                        'nilai_pendidikan_3',
                        'nama_sertifikat_1',
                        'lembaga_sertifikat_1',
                        'nilai_sertifikat_1',
                        'tahun_sertifikat_1',
                        'nama_sertifikat_2',
                        'lembaga_sertifikat_2',
                        'nilai_sertifikat_2',
                        'tahun_sertifikat_2',
                        'nama_sertifikat_3',
                        'lembaga_sertifikat_3',
                        'nilai_sertifikat_3',
                        'tahun_sertifikat_3',
                        'nama_sertifikat_4',
                        'lembaga_sertifikat_4',
                        'nilai_sertifikat_4',
                        'tahun_sertifikat_4',
                        'nama_sertifikat_5',
                        'lembaga_sertifikat_5',
                        'nilai_sertifikat_5',
                        'tahun_sertifikat_5',
                    ],
                ]

                valColumn2.push([
                    '1',
                    'Putri Amalia',
                    'Purakarta',
                    '1997-01-20',
                    'putri@gmail.com',
                    'www.link.com',
                    '0812121212',
                    'Muhammad Ruki',
                    'Kerabat',
                    '0812121213',
                    'Laki - Laki / Perempuan',
                    'Belum Menikah / Sudah Menikah',
                    'Cideng, Jakarta Barat',
                    'Purakarta',
                    '',
                    '121200019912121',
                    '092542943456000',
                    '0000127295921',
                    '18007865432',
                    '100019112121',
                    'BCA',
                    'Putri Amalia',
                    '1000000',
                    '',
                    '10000000',
                    '2022-01-20',
                    '2023-01-20',
                    '12',
                    '10',
                    'IT Suport',
                    'PT. ABCD',
                    'kontrak / frelance / magang / probation',
                    '2010-10-01',
                    '2014-10-01',
                    'jakarta',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    'Univesitas ABC',
                    'S1',
                    'sistem informasi',
                    '2005',
                    '2009',
                    '4.00',
                    'Univesitas ABC',
                    'S2',
                    'Sistem Informasi',
                    '2010',
                    '2012',
                    '40.00',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    'Major Cyber Scurity',
                    'Lembaga ABC',
                    '70',
                    '2010',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                ])
                // Membuat lembar kerja Excel dari data
                const worksheet = XLSX.utils.aoa_to_sheet(valColumn);
                const worksheet2 = XLSX.utils.aoa_to_sheet(valColumn2);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
                XLSX.utils.book_append_sheet(workbook, worksheet2, 'Guide');

                // Menghasilkan file Excel
                const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

                console.log(excelBuffer);
                resolve({ error: null, result: excelBuffer })
            } catch (error) {
                reject(error)
            }
        })
    }

    static uploadFileNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // cari file di directory
                const excelFilePath = path.join(__dirname, '../../public/upload', `${data.files.file_non_selection?.[0].filename}`);

                // Baca file Excel
                const workbook = XLSX.readFile(excelFilePath);

                // Ambil nama worksheet pertama
                const firstSheetName = workbook.SheetNames[0];

                // Ambil worksheet pertama
                const worksheet = workbook.Sheets[firstSheetName];

                // Konversi worksheet menjadi objek JSON
                const dataRows = XLSX.utils.sheet_to_json(worksheet);

                let dataExperince = []
                let dataEducation = []
                let dataSertificate = []


                // //Seekerby job provider
                const { count: employeeCount, rows: employeeRows } = await employee.findAndCountAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        is_active: 'active'
                    }
                });

                // // count employe non selection
                const { count: employeeNonSelectionCount, rows: employeeNonSelectionRows } = await employee.findAndCountAll({
                    where: {
                        job_provider_id: data.job_provider_id,
                        selection_type: "non_selection",
                    }
                });

                const repeatCount = `${employeeNonSelectionCount}`.repeat(4);
                const genereteJobPostId = `nonselection_${repeatCount}`
                if (dataRows.length < 1) return resolve({ error: true, result: { message: 'data di file kosong' } })


                // let chekcEmail
                let emailsToCheck = [];
                let nikToCheck = [];
                for (let i = 0; i < dataRows.length; i++) {
                    const member = dataRows[i].email;
                    const checkNik = dataRows[i].nik_ktp;
                    emailsToCheck.push(member);
                    nikToCheck.push(checkNik);
                    // member.forEach(val => {
                    // });
                };
                // Melakukan pencarian untuk setiap email
                const promises = emailsToCheck.map((email) => {
                    if (email) {
                        return users.findOne({ where: { email } });
                    }
                });
                // Melakukan pencarian untuk setiap email
                const promisesNik = nikToCheck.map((nik) => {
                    if (nik) {
                        return job_seeker.findOne({ where: { identity_number: nik } });
                    }
                });

                // Menunggu semua pencarian selesai
                const results = await Promise.all(promises);
                const resultsNIK = await Promise.all(promisesNik);

                // Melakukan sesuatu dengan hasil pencarian
                let messageValidateEmail = []
                let datasDumplicate = []
                results.forEach((result, index) => {
                    if (result) {
                        const error = `${emailsToCheck[index]} sudah terdaftar`
                        messageValidateEmail.push({ error })
                        datasDumplicate.push({ email: emailsToCheck[index] })
                    }
                })
                resultsNIK.forEach((result, index) => {
                    if (result) {
                        const error = `nik ${nikToCheck[index]} sudah terdaftar`
                        messageValidateEmail.push({ error })
                        datasDumplicate.push({ nik: nikToCheck[index] })
                    }
                })


                const dataRow = dataRows.filter((valCheck) => {
                    return !datasDumplicate.some((dataItem) => {
                        return (dataItem.email === valCheck?.email && dataItem.nik_ktp === valCheck?.nik);
                    });
                });


                if (dataRow.length > 0) {
                    for (let a = 0; a < dataRow?.length; a++) {
                        // random password
                        let passwordGenerate = "";
                        const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
                        for (let i = 0; i < 8; i++) {
                            const randomIndex = Math.floor(Math.random() * charset.length);
                            passwordGenerate += charset.charAt(randomIndex);
                        }

                        // body send to users
                        const payloadSend = {
                            name: dataRow[a]?.nama ? dataRow[a]?.nama : null,
                            email: dataRow[a]?.email ? dataRow[a]?.email : null,
                            password: sha256(passwordGenerate),
                            role: 'jobseeker'
                        }


                        // create to users
                        const saveUsers = await users.create(payloadSend)
                        if (!saveUsers) {
                            return resolve({ result: 'tambah data gagal', error: true })
                        }

                        // send email
                        const { error, message } = sendEmailHelper.emailSend({ email: dataRow[a]?.email, name: dataRow[a]?.nama, password: passwordGenerate })
                        if (error) {
                            return resolve({ error: true, result: message })
                        }


                        // body send to jobseeker
                        const payloadToJObseeker = {
                            id: nanoid(),
                            user_id: saveUsers?.id,
                            gender: dataRow[a]?.jenis_kelamin ? dataRow[a]?.jenis_kelamin : null,
                            place_birth: dataRow[a]?.tempat_lahir ? dataRow[a]?.tempat_lahir : null,
                            date_birth: dataRow[a]?.tanggal_lahir ? moment(dataRow[a]?.tanggal_lahir).format('YYYY-MM-DD h:mm:ss') : null,
                            linkedin: dataRow[a]?.url_linkedin ? dataRow[a]?.url_linkedin : null,
                            handphone: dataRow[a]?.nomor_hp ? dataRow[a]?.nomor_hp : null,
                            residential_address: dataRow[a]?.alamat_domisili ? dataRow[a]?.alamat_domisili : null,
                            address_on_identity_card: dataRow[a]?.alamat_sesuai_ktp ? dataRow[a]?.alamat_sesuai_ktp : null,
                            marital_status: dataRow[a]?.status_pernikahan ? dataRow[a]?.status_pernikahan : null,
                            identity_number: dataRow[a]?.nik_ktp ? dataRow[a]?.nik_ktp : null,
                            npwp_number: dataRow[a]?.npwp ? dataRow[a]?.npwp : null,
                            bpjskes: dataRow[a]?.nomor_bpjs ? dataRow[a]?.nomor_bpjs : null,
                            bpjstik: dataRow[a]?.nomor_bpjstk ? dataRow[a]?.nomor_bpjstk : null,
                            bank_account_number: dataRow[a]?.nomor_rekening ? dataRow[a]?.nomor_rekening : null,
                            bank_account_name: dataRow[a]?.nama_rekening ? dataRow[a]?.nama_rekening : null,
                            bank_name: dataRow[a]?.nama_bank ? dataRow[a]?.nama_bank : null,
                            emergency_number: dataRow[a]?.nomor_kontak_darurat ? dataRow[a]?.nomor_kontak_darurat : null,
                            emergency_name: dataRow[a]?.nama_kontak_darurat ? dataRow[a]?.nama_kontak_darurat : null,
                            emergency_status: dataRow[a]?.hubungan_dengan_kontak_darurat ? dataRow[a]?.hubungan_dengan_kontak_darurat : null,
                            scope: dataRow[a]?.ruang_lingkup_pekerjaan ? dataRow[a]?.ruang_lingkup_pekerjaan : null,
                            work_position: null,
                            salary_exspectation: dataRow[a]?.THP ? dataRow[a]?.THP : null,
                        }

                        // save to table job_seeker
                        const saveJobSeeker = await job_seeker.create(payloadToJObseeker)
                        if (!saveJobSeeker) {
                            return resolve({ result: 'tambah data gagal', error: true })
                        }


                        // // experience 
                        for (let b = 1; b <= 5; b++) {
                            const company_name = `nama_perusahaan_pengalaman_${b}`
                            const employment_contract = `jenis_kontrak_pengalaman_${b}`
                            const start_working = `tanggal_masuk_pengalaman_${b}`
                            const end_working = `tanggal_keluar_pengalaman_${b}`
                            const location = `lokasi_kerja_pengalaman_${b}`
                            const departments = `role_pengalaman_${b}`

                            // if (dataRow[a]?.[departments] && dataRow[a]?.[company_name] && dataRow[a]?.[employment_contract] && dataRow[a]?.[start_working] && dataRow[a]?.[end_working] && dataRow[a]?.[location]) {
                            if (dataRow[a]?.[company_name]) {
                                const payloadSendExperience = {
                                    id: nanoid(),
                                    job_seeker_id: saveUsers?.id,
                                    department: dataRow[a]?.[departments] ? dataRow[a]?.[departments] : null,
                                    company_name: dataRow[a]?.[company_name] ? dataRow[a]?.[company_name] : null,
                                    employment_contract: dataRow[a]?.[employment_contract] ? dataRow[a]?.[employment_contract] : null,
                                    start_working: dataRow[a]?.[start_working] ? moment(dataRow[a]?.[start_working]).format('YYYY-MM-DD h:mm:ss') : null,
                                    end_working: dataRow[a]?.[end_working] ? moment(dataRow[a]?.[end_working]).format('YYYY-MM-DD h:mm:ss') : null,
                                    location: dataRow[a]?.[location] ? dataRow[a]?.[location] : null
                                }
                                dataExperince.push(payloadSendExperience)
                            }
                        }

                        // //education
                        for (let c = 1; c <= 3; c++) {
                            const institute_name = `nama_institusi_pendidikan_${c}`
                            const degree = `jenjang_pendidikan_${c}`
                            const education_program = `jurusan_pendidikan_${c}`
                            const start_study = `tanggal_masuk_pendidikan_${c}`
                            const end_study = `tanggal_keluar_pendidikan_${c}`
                            const ipk = `nilai_pendidikan_${c}`

                            // if (dataRow[a]?.[departments] && dataRow[a]?.[company_name] && dataRow[a]?.[employment_contract] && dataRow[a]?.[start_working] && dataRow[a]?.[end_working] && dataRow[a]?.[location]) {
                            if (dataRow[a]?.[institute_name]) {
                                const payloadSendEducation = {
                                    id: nanoid(),
                                    job_seeker_id: saveUsers?.id,
                                    institute_name: dataRow[a]?.[institute_name] ? dataRow[a]?.[institute_name] : null,
                                    degree: dataRow[a]?.[degree] ? dataRow[a]?.[degree] : null,
                                    education_program: dataRow[a]?.[education_program] ? dataRow[a]?.[education_program] : null,
                                    start_study: dataRow[a]?.[start_study] ? moment(dataRow[a]?.[start_study]).format('YYYY-MM-DD h:mm:ss') : null,
                                    end_study: dataRow[a]?.[end_study] ? moment(dataRow[a]?.[end_study]).format('YYYY-MM-DD h:mm:ss') : null,
                                    ipk: dataRow[a]?.[ipk] ? dataRow[a]?.[ipk] : null,
                                }

                                dataEducation.push(payloadSendEducation)
                            }
                        }

                        // // sertificate
                        for (let c = 1; c <= 5; c++) {
                            const certificate_name = `nama_sertifikat_${c}`
                            const organizer = `lembaga_sertifikat_${c}`
                            const scores = `nilai_sertifikat_${c}`
                            const certificate_year = `tahun_sertifikat_${c}`

                            // if (dataRow[a]?.[departments] && dataRow[a]?.[company_name] && dataRow[a]?.[employment_contract] && dataRow[a]?.[start_working] && dataRow[a]?.[end_working] && dataRow[a]?.[location]) {
                            if (dataRow[a]?.[certificate_name]) {
                                const payloadSendSertificate = {
                                    id: nanoid(),
                                    job_seeker_id: saveUsers?.id,
                                    name: dataRow[a]?.nama ? dataRow[a]?.nama : null,
                                    certificate_name: dataRow[a]?.[certificate_name] ? dataRow[a]?.[certificate_name] : null,
                                    organizer: dataRow[a]?.[organizer] ? dataRow[a]?.[organizer] : null,
                                    scores: dataRow[a]?.[scores] ? dataRow[a]?.[scores] : null,
                                    certificate_year: dataRow[a]?.[certificate_year] ? dataRow[a]?.[certificate_year] : null,
                                }
                                dataSertificate.push(payloadSendSertificate)
                            }
                        }

                        // save data employe
                        const plus = 1 + a
                        const payloadSendEmployee = {
                            id: nanoid(),
                            registration_number_employees: `${moment(new Date()).format('YYMM')}${String(employeeCount + plus).padStart(5, '0')}`,
                            job_provider_id: data.job_provider_id,
                            job_seeker_id: saveUsers?.id,
                            // job_level_id: null,
                            // job_specialist_id: null,
                            // employee_type: null,
                            salary: dataRow[a]?.THP ? dataRow[a]?.THP : null,
                            start_date: dataRow[a].tanggal_awal_kontrak ? moment(dataRow[a].tanggal_awal_kontrak).format('YYYY-MM-DD') : null,
                            end_date: dataRow[a].tanggal_akhir_kontrak ? moment(dataRow[a].tanggal_akhir_kontrak).format('YYYY-MM-DD') : null,
                            selection_type: "non_selection",
                            new_hiring: "false",
                            is_active: "tahap 2",
                            job_post_id: genereteJobPostId,
                            ptkp_status: dataRow[a]?.status_ptkp ? dataRow[a]?.status_ptkp : null,
                            company_registration_number: dataRow[a].nik_perusahaan ? dataRow[a].nik_perusahaan : null,
                        }

                        // save data employ
                        const saveEmloyee = await employee.create(payloadSendEmployee)
                    }
                }

                // save to table expereince job seeker
                if (dataExperince && dataExperince.length > 0) {
                    const saveExpereiceJobSeeker = await experience_job_seeker.bulkCreate(dataExperince)
                    if (!saveExpereiceJobSeeker) {
                        return resolve({ error: true, message: 'save to expereince_job_seeker error' })
                    }
                }

                // save to table education job seeker
                if (dataEducation && dataEducation.length > 0) {
                    const saveEducationJobSeeker = await education_job_seeker.bulkCreate(dataEducation)
                    if (!saveEducationJobSeeker) {
                        return resolve({ error: true, message: 'save to education_job_seeker error' })
                    }
                }

                // save to table sertificate job seeker
                if (dataSertificate && dataSertificate.length > 0) {
                    const saveSertificateJobSeeker = await certificate_job_seeker.bulkCreate(dataSertificate)
                    if (!saveSertificateJobSeeker) {
                        return resolve({ error: true, message: 'save to education_job_seeker error' })
                    }
                }


                // hapus file jika semua proses selesai
                fs.unlink(excelFilePath, (err) => {
                    if (err) {
                        console.error('Error saat menghapus file:', err);
                        resolve({ error: true, result: { message: err } })
                        return;
                    }
                    console.log('hapus file success');
                });


                resolve({ error: null, result: { message: 'success', data: { job_post_id: genereteJobPostId, validate_data: datasDumplicate.length > 0 ? datasDumplicate : null } } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static createQuestionNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get name provider
                const getProvider = await job_provider.findByPk(data?.job_provider_id, {
                    attributes: ['name']
                })
                const sendPayloadModul = {
                    id: nanoid(),
                    job_provider_id: data?.job_provider_id,
                    modul_name: `non selection ${getProvider.name.replace(/[.,\s]/g, '').toLowerCase()}`,
                    active: "Active"
                }

                // save to table modul parent
                const saveParentModul = await freetest_modul.create(sendPayloadModul)
                if (!saveParentModul) {
                    return resolve({ error: true, result: { message: 'create modul parent error' } })
                }

                const sendPayloadModulDetail = {
                    id: nanoid(),
                    pretest_modul_id: sendPayloadModul.id,
                    category_id: '2M-8Jkm7NtAQ7uxombCp3',
                    type: 'Modul Upload Document',
                    title_test: data?.body?.title_test,
                    instructions: "<p>silahkan upload tentang anda</p>",
                    logo: 'phototv',
                    duration: null,
                    deadline: null,
                    active: 'Active',
                }

                // save to table modul detail
                const saveParentModulDetail = await pretest_modul_detail.create(sendPayloadModulDetail)
                if (!saveParentModulDetail) {
                    return resolve({ error: true, result: { message: 'create modul detail error' } })
                }

                const paylaodSendQuestion = {
                    id: nanoid(),
                    pretest_modul_detail_id: sendPayloadModulDetail.id,
                    question: data?.body?.question
                }

                // save to table pretest question
                const savePretestQuestion = await freetest_question.create(paylaodSendQuestion)
                if (!savePretestQuestion) {
                    return resolve({ error: true, result: { message: 'create question error' } })
                }


                const payloadSendModulUsed = {
                    id: nanoid(),
                    job_provider_id: data?.job_provider_id,
                    job_post_id: data?.job_post_id,
                    pretest_modul_detail: sendPayloadModulDetail.id

                }

                // save to table modul used
                const savePretestModulUsed = await pretest_modul_used.create(payloadSendModulUsed)
                if (!savePretestModulUsed) {
                    return resolve({ error: true, result: { message: 'create modul used error' } })
                }


                const payloadSendModulDetailUsed = {
                    id: nanoid(),
                    job_post_id: data?.job_post_id,
                    job_provider_id: data?.job_provider_id,
                    category_id: "2M-8Jkm7NtAQ7uxombCp3"
                }

                // save to table modul detail used
                const savePretestModulDetailUsed = await pretest_modul_detail_used.create(payloadSendModulDetailUsed)
                if (!savePretestModulDetailUsed) {
                    return resolve({ error: true, result: { message: 'create modul detail used error' } })
                }


                // list employee non selection
                const getemployeeNonselection = await employee.findAll({
                    where: {
                        job_post_id: data?.job_post_id,
                        job_provider_id: data?.job_provider_id,
                        is_active: 'tahap 2'
                    },
                    attributes: ['job_seeker_id']
                })

                if (getemployeeNonselection.length < 1) {
                    return resolve({ error: true, result: { message: 'list employee non selection tidak ditemukan' } })
                }
                for (let a = 0; a < getemployeeNonselection.length; a++) {
                    const payloadSendRoomMessage = {
                        type_user: "job seeker",
                        job_provider_id: data?.job_provider_id,
                        sender_id: data?.user_id,
                        recipent_id: getemployeeNonselection[a]?.job_seeker_id,
                        title: "Test wawancara mandiri",
                        schedule: data?.body?.schedule ? moment(data?.body?.schedule).format('YYYY-MM-DD') : null,
                        status: data?.body?.schedule ? "nonactive" : "active",
                        is_priority: 'pretest_nonselection'
                    }

                    // save to table room message
                    const saveRoomMessage = await room_message.create(payloadSendRoomMessage)
                    if (!saveRoomMessage) {
                        return resolve({ error: true, result: { message: 'create room message error' } })
                    }


                    const payloadSendMessageDetail = {
                        room_message_id: payloadSendRoomMessage.id,
                        sender_id: data?.user_id,
                        opening_text: "",
                        main_text: data?.body?.question,
                        closing_text: "",
                        file: data?.files.file_message ? `${configEnv?.base_url}${data?.files?.file_message[0]?.path}` : null,
                        is_read: "false"
                    }

                    // save to table  message detail
                    const saveMessageDetail = await detail_message.create(payloadSendMessageDetail)
                    if (!saveMessageDetail) {
                        return resolve({ error: true, result: { message: 'create message detail error' } })
                    }
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getListEmployeeNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const whereClause = {
                    job_provider_id: data?.job_provider_id,
                    selection_type: "non_selection",
                }

                if (data?.status_step) {
                    whereClause.is_active = data?.status_step
                }
                const getList = await employee.findAll({
                    where: whereClause,
                    include: [
                        {
                            model: users, as: 'employee_data',
                            attributes: ['id', 'name', 'photo'],
                        }
                    ],
                })

                if (!getList) {
                    return resolve({ error: true, result: { message: 'error get list' } })
                }
                const arrData = []
                for (let a = 0; a < getList.length; a++) {
                    const objData = {
                        employee_id: getList[a].dataValues?.id,
                        employee_photo: getList[a].dataValues?.employee_data?.photo || null,
                        employee_name: getList[a].dataValues?.employee_data?.name,
                        employee_type: getList[a].dataValues?.employee_type,
                    }


                    const checkDocument = await document_job_seeker.findOne({
                        where: {
                            job_seeker_id: getList[a].dataValues?.employee_data?.id
                        },
                        attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                    })

                    let document_completes = false

                    // check apakah ada dokumen yang belum di upload
                    if (checkDocument) {
                        // Ambil semua field-nya
                        const fieldValues = Object.values(checkDocument?.dataValues);

                        // Periksa apakah ada setidaknya satu field yang kosong atau null
                        const isAnyFieldEmptyOrNull = fieldValues.some(value => value === null || value === '');
                        document_completes = isAnyFieldEmptyOrNull ? false : true;
                    } else {
                        document_completes = false
                    }


                    // check employee data
                    const fieldFormEmployee = Object.values(getList[a]?.dataValues);

                    // Periksa apakah ada setidaknya satu field yang kosong atau null
                    const isAnyFielEmplloyee = fieldFormEmployee.some(value => value === null || value === '');
                    document_completes = isAnyFielEmplloyee ? false : true;



                    // get seeker
                    const getSeekerData = await job_seeker.findOne({
                        where: {
                            user_id: getList[a].dataValues?.employee_data?.id
                        },
                        attributes: ['place_birth', 'date_birth', 'linkedin', 'handphone', 'residential_address', 'address_on_identity_card', 'marital_status', 'identity_number', 'bank_account_number', 'salary_exspectation', 'bank_account_name', 'bank_name', 'emergency_name', 'emergency_number', 'emergency_status', 'scope', 'gender']
                    })


                    // check employee data
                    const fieldFormSeeker = Object.values(getSeekerData.dataValues);

                    // Periksa apakah ada setidaknya satu field yang kosong atau null
                    const isAnyFielSeeker = fieldFormSeeker.some(value => value === null || value === '');
                    document_completes = isAnyFielSeeker ? false : true;

                    objData.document_complete = document_completes
                    arrData.push(objData)
                }


                let employee_complete
                let employee_uncomplete
                if (arrData) {
                    employee_complete = arrData.filter((valtrue) => valtrue?.document_complete == true)
                    employee_uncomplete = arrData.filter((valfalse) => valfalse?.document_complete == false)
                }

                const objReponse = {
                    complete: employee_complete.length > 0 ? employee_complete : null,
                    uncomplete: employee_uncomplete.length > 0 ? employee_uncomplete : null
                }
                resolve({ error: null, result: { message: 'success', data: data?.status_step == "tahap 2" ? objReponse : arrData } })

            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteListEmployeeNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {
                let job_seeker_id = []
                const employee_id = data?.body?.employee_id
                if (employee_id?.length < 1) return resolve({ error: null, result: { message: 'tidak ada karyawan yang dipilih' } })
                for (let a = 0; a < employee_id.length; a++) {

                    var checkDataEmployee = await employee.findOne({
                        where: {
                            id: employee_id[a],
                            job_provider_id: data?.job_provider_id,
                            is_active: 'tahap 2'
                        }
                    })

                    // process id valid
                    if (checkDataEmployee) {

                        // group job_seeker_id
                        job_seeker_id.push(checkDataEmployee?.job_seeker_id)
                        // hapus employee
                        const deleteEmployee = await checkDataEmployee.destroy()
                    }
                }



                if (job_seeker_id && job_seeker_id?.length > 0) {
                    for (let b = 0; b < job_seeker_id?.length; b++) {
                        // hapus experince
                        await experience_job_seeker.destroy({
                            where: {
                                job_seeker_id: job_seeker_id[b]
                            }
                        });

                        // hapus education
                        await education_job_seeker.destroy({
                            where: {
                                job_seeker_id: job_seeker_id[b]
                            }
                        });

                        // hapus serficate
                        await certificate_job_seeker.destroy({
                            where: {
                                job_seeker_id: job_seeker_id[b]
                            }
                        });

                        // hapus document
                        await document_job_seeker.destroy({
                            where: {
                                job_seeker_id: job_seeker_id[b]
                            }
                        });

                        // hapus seeker
                        await job_seeker.destroy({
                            where: {
                                user_id: job_seeker_id[b]
                            }
                        });

                        //hapus user
                        await users.destroy({
                            where: {
                                id: job_seeker_id[b]
                            }
                        });
                    }
                }


                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static reminderEmployeeNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {

                let job_seeker_id = []
                const employee_id = data?.body?.employee_id
                if (employee_id.length < 1) return resolve({ error: null, result: { message: 'tidak ada karyawan yang dipilih' } })
                for (let a = 0; a < employee_id.length; a++) {

                    const checkDataEmployee = await employee.findOne({
                        where: {
                            id: employee_id[a],
                            job_provider_id: data?.job_provider_id,
                            selection_type: "non_selection",
                        }
                    })

                    // process id valid
                    if (checkDataEmployee) {
                        // data send notif
                        const payloadSendNotif = {
                            recipent_id: employee_id[a],
                            sender_id: null,
                            type_user: "jobseeker",
                            title: `Peringatan...!!`,
                            content: `Harap Segera Lengkapi Data Diri Anda Untuk Melanjutkan Proses Seleksi`,
                            date: null,
                            is_read: "false"
                        }
                        // create notifi activity 
                        await notificationHelper.notifActivity({ payload: payloadSendNotif })

                        // group job_seeker_id
                        job_seeker_id.push(checkDataEmployee?.job_seeker_id)

                    }
                }



                for (let b = 0; b < job_seeker_id.length; b++) {
                    const payloadSendRoomMessage = {
                        type_user: "job seeker",
                        job_provider_id: data?.job_provider_id,
                        sender_id: data?.member_id,
                        recipent_id: job_seeker_id[b],
                        title: "Mohon Lengkapi Data",
                        schedule: null,
                        status: "active",
                        is_priority: 'false'
                    }

                    // // save to table room message
                    const saveRoomMessage = await room_message.create(payloadSendRoomMessage)
                    if (!saveRoomMessage) {
                        return resolve({ error: true, result: { message: 'create room message error' } })
                    }


                    const payloadSendMessageDetail = {
                        room_message_id: saveRoomMessage.id,
                        sender_id: data?.member_id,
                        opening_text: "Dengan hormat,",
                        main_text: "Mohon untuk kesediaan saudara untuk melengkapi data sesegera mungkin sebelum batas waktu berakhir. ",
                        closing_text: "Terima kasih",
                        file: null,
                        is_read: "false"
                    }
                    // // save to table  message detail
                    const saveMessageDetail = await detail_message.create(payloadSendMessageDetail)

                    if (!saveMessageDetail) {
                        return resolve({ error: true, result: { message: 'create message detail error' } })
                    }
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static nexStepNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const employee_id = data?.body?.employee_id
                if (employee_id.length < 1) return resolve({ error: null, result: { message: 'tidak ada karyawan yang dipilih' } })
                for (let a = 0; a < employee_id.length; a++) {

                    const checkDataEmployee = await employee.findOne({
                        where: {
                            id: employee_id[a],
                            job_provider_id: data?.job_provider_id,
                            selection_type: "non_selection",
                            is_active: 'tahap 2'
                        }
                    })

                    // process id valid
                    if (checkDataEmployee) {

                        //update status
                        await checkDataEmployee.update({
                            is_active: 'tahap 3'
                        })

                    }
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

    static finishStepNonSelection(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const employee_id = data?.body?.employee_id
                if (employee_id.length < 1) return resolve({ error: null, result: { message: 'tidak ada karyawan yang dipilih' } })
                for (let a = 0; a < employee_id.length; a++) {

                    const checkDataEmployee = await employee.findOne({
                        where: {
                            id: employee_id[a],
                            job_provider_id: data?.job_provider_id,
                            selection_type: "non_selection",
                            is_active: 'tahap 3'
                        }
                    })

                    // process id valid
                    if (checkDataEmployee) {

                        //update status
                        await checkDataEmployee.update({
                            is_active: 'active'
                        })

                    }
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

}
module.exports = selectionHelper