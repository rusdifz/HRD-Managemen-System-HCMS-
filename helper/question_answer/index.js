const { sequelize, freetest_modul, job_provider, freetest_question, master_category, apply_job_answer, pretest_modul_detail, freetest_multiple_choice_answer, apply_job_score, apply_job, pretest_modul_used, pretest_modul_detail_used, job_post, temporary_countdown, job_seeker, master_job_specialists } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const { v4: uuidv4 } = require('uuid');
const configEnv = process.env
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const fs = require('fs');
const masterJobPostHelper = require('../master_data/job_post')

class questionHelper {
    static getPreTest(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get list apply job 
                const getApplyJob = await apply_job.findAll({
                    where: {
                        job_seeker_id: data.job_seeker_id
                    },
                    include: [
                        {
                            model: job_post, as: 'data_job_post',
                            attributes: ['id', 'job_provider_id', 'job_title', 'status_active', 'closed_post']
                        },
                    ],
                    order: [['createdAt', 'desc']],
                    attributes: ['job_post_id']
                })
                if (!getApplyJob) {
                    return resolve({
                        error: null, result: {
                            message: 'success',
                            data: []
                        }
                    })
                }

                let dataAll = []
                for (let i = 0; i < getApplyJob.length; i++) {
                    const getJobProvider = await job_provider.findByPk(getApplyJob[i]?.dataValues?.data_job_post?.job_provider_id, {
                        attributes: ['id', 'name']
                    })

                    let objData = {
                        job_post_id: getApplyJob[i]?.dataValues?.data_job_post?.id,
                        job_provider_name: getJobProvider?.name,
                        job_title: getApplyJob[i]?.dataValues?.data_job_post?.job_title,
                        status_active: getApplyJob[i]?.dataValues?.data_job_post?.status_active,
                        detail: []
                    }
                    dataAll.push(objData)

                    const getMasterCategory = await master_category.findAll({
                        where: {
                            type: 'pretest'
                        },
                        attributes: ['id', 'category_name'],
                        order: [['createdAt', 'asc']]
                    })
                    if (!getMasterCategory) {
                        return resolve({ error: true, result: { message: 'kategori tidak ditemukan' } })
                    }

                    for (let z = 0; z < getMasterCategory.length; z++) {
                        const category_id = getMasterCategory[z]?.dataValues?.id;
                        let objAll = {
                            ...getMasterCategory[z].dataValues,
                            deadline: getApplyJob[i]?.dataValues?.data_job_post?.closed_post
                        }
                        const getModulUserd = await pretest_modul_detail_used.findAll({
                            where: { job_post_id: getApplyJob[i]?.dataValues?.job_post_id },
                            attributes: ['pretest_modul_detail']
                        })


                        let modul = null
                        for (let x = 0; x < getModulUserd.length; x++) {
                            const getDetailModul = await pretest_modul_detail.findAll({
                                where: {
                                    id: getModulUserd[x]?.dataValues?.pretest_modul_detail,
                                    category_id: getMasterCategory[z]?.dataValues?.id,
                                    deletedAt: null
                                },
                                attributes: ['id', 'pretest_modul_id', 'type', 'title_test']
                            });

                            // Loop melalui detail modul untuk setiap modul user

                            getDetailModul.forEach(async (modulUser) => {
                                //kodisi yang saya maksud


                                // objAll.modul = modulUser ? modulUser.dataValues : null;
                                modul = modulUser.dataValues

                                // get score 
                                const getScore = await apply_job_score.findAll({
                                    where: {
                                        job_seeker_id: data.job_seeker_id,
                                        job_post_id: getApplyJob[i]?.dataValues?.job_post_id,
                                        pretest_modul_detail_id: getModulUserd[x]?.dataValues?.pretest_modul_detail
                                    },
                                    attributes: ['score']
                                });

                                if (getScore.length > 0) {
                                    for (let a = 0; a < getScore.length; a++) {
                                        if (getScore[a].score) {
                                            objAll.in_review = false;
                                        } else {
                                            objAll.in_review = true;
                                        }
                                        objAll.score = getScore[a].score;
                                    }
                                } else {
                                    objAll.score = null;
                                }
                            });
                            objAll.modul = modul
                        }
                        objData.detail.push(objAll)

                    }

                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: dataAll
                    }
                })

            } catch (error) {
                reject(error)
            }
        })
    }

    static getPreviewQuestion(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getQuestion = await pretest_modul_detail.findAll({
                    where: {
                        id: data.pretest_modul_detail_id,
                        deletedAt: null
                    },
                    attributes: ['id', 'type', 'title_test', 'instructions', 'duration', 'deadline']
                })

                if (!getQuestion) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }

                const { rows, count } = await freetest_question.findAndCountAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        deletedAt: null
                    }
                })
                const getALl = {
                    ...getQuestion[0]?.dataValues,
                    count_question: count,
                    job_post_id: data.job_post_id,

                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: getALl
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static getQuestion(data) {
        return new Promise(async (resolve, reject) => {
            try {


                // ambil type modul untuk kondisi sort
                const getModulType = await pretest_modul_detail.findOne({
                    where: {
                        id: data.pretest_modul_detail_id,
                        deletedAt: null
                    }
                })


                let orderCluse
                if (getModulType) {
                    if (getModulType.type === "Modul Live Recording") {
                        orderCluse = [['createdAt', 'asc']]
                    }

                }
                const page = data.paginate;
                const perPage = 5;
                const getQuestion = await pretest_modul_detail.findAll({
                    where: {
                        id: data.pretest_modul_detail_id,
                        deletedAt: null
                    },
                    include: [
                        {
                            model: freetest_question, as: 'data_question',
                            attributes: ['id', 'question'],
                            where: {
                                deletedAt: null
                            },
                            limit: perPage,
                            offset: (page - 1) * perPage,
                            order: orderCluse
                        }
                    ],
                    order: [['createdAt', 'asc']],
                    attributes: ['id', 'type', 'duration', 'title_test', 'instructions'],
                })

                if (!getQuestion) {
                    return resolve({ error: true, result: { message: 'data tidak ditemukan' } })
                }

                const countDownData = await temporary_countdown.findOne({
                    where: {
                        job_post_id: data.job_post_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        job_seeker_id: data.job_seeker_id
                    },
                    attributes: ['start_time', 'end_time']
                })

                let countdowns = {}
                // cek apakah sudah ada data di temporary_countdown
                if (!countDownData) {
                    // get countdown
                    const startTime = moment();
                    // Menambahkan waktu dengan format menit
                    const endTime = startTime.clone().add(getQuestion[0]?.dataValues?.duration, 'minutes');
                    const payloadTemporaryCountDown = {
                        id: nanoid(),
                        job_post_id: data.job_post_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        job_seeker_id: data.job_seeker_id,
                        start_time: moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
                        end_time: moment(endTime).format('YYYY-MM-DD HH:mm:ss')
                    }

                    const saveemporaryCountDown = await temporary_countdown.create(payloadTemporaryCountDown)
                    countdowns.start_time = moment(startTime).format('YYYY-MM-DD HH:mm:ss')
                    countdowns.end_time = moment(endTime).format('YYYY-MM-DD HH:mm:ss')
                } else {
                    countdowns.start_time = moment(countDownData.dataValues.start_time).format('YYYY-MM-DD HH:mm:ss')
                    countdowns.end_time = moment(countDownData.dataValues.end_time).format('YYYY-MM-DD HH:mm:ss')
                }
                let dataAll = []
                for (let x = 0; x < getQuestion.length; x++) {
                    const question = getQuestion[x].dataValues.data_question;
                    // // objData.multiple_choise_ansewe = choiseAnswer[0].dataValues ? choiseAnswer : null
                    // question.forEach(async (element) => {
                    for (const element of question) {
                        let objData = {
                            job_post_id: data.job_post_id,
                            pretest_modul_detail_id: getQuestion[x]?.dataValues.id,
                            pretest_question_id: element?.id,
                            // job_post_id: element.job_post_id,
                            question: element.question
                        }


                        // get multiple choise
                        const getMultiple = await freetest_multiple_choice_answer.findAll({
                            where: {
                                freetest_question_id: element?.dataValues.id,
                                deletedAt: null
                            },
                            order: [['alphabet', 'asc']],
                            attributes: ['alphabet', 'text']
                        })
                        if (getMultiple && getMultiple.length > 0) {
                            objData.multiple_choise_question = getMultiple
                        } else {
                            objData.multiple_choise_question = null
                        }

                        // console.log(getMultiple);
                        const getAnswer = await apply_job_answer.findAll({
                            where: {
                                pretest_question_id: element?.dataValues.id,
                                job_post_id: data.job_post_id,
                                job_seeker_id: data.job_seeker_id
                            },
                            order: [['createdAt', 'asc']],
                            attributes: ['answer', 'file'],
                        })
                        if (getAnswer && getAnswer.length > 0) {
                            getAnswer.forEach(val => {
                                objData.answer = val.answer ? val.answer : val.file
                            });
                        } else {
                            objData.answer = null
                        }
                        dataAll.push(objData)
                    };
                }

                const getCountQuestion = await freetest_question.findAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        deletedAt: null

                    },
                })
                const count = getCountQuestion?.length / 5
                let paginate = []
                for (let i = 0; i < count; i++) {
                    const element = i + 1;
                    paginate.push(element)

                }

                const dataResponse = {
                    title_test: getQuestion[0]?.dataValues.title_test,
                    type_test: getQuestion[0]?.dataValues.type,
                    instructions: getQuestion[0]?.dataValues.instructions,
                    paginate: paginate,
                    pages: page,
                    countdown: countdowns,
                    question: dataAll
                }

                resolve({
                    error: null, result: {
                        message: 'success',
                        data: dataResponse
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static postAnswer(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkAnsware = await apply_job_answer.findOne({
                    where: {
                        job_seeker_id: data.job_seeker_id,
                        job_post_id: data.body.job_post_id,
                        pretest_question_id: data.body.pretest_question_id
                    }
                })



                let sttsPost = false
                if (!checkAnsware) {
                    // belum melakuan jawaban jadi create
                    const payloadSave = {
                        id: nanoid(),
                        job_seeker_id: data.job_seeker_id,
                        job_post_id: data.body.job_post_id,
                        pretest_question_id: data.body.pretest_question_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                        answer: data.body.answer ? data.body.answer : null,
                        file: data.files.file_answer ? configEnv.base_url + data.files.file_answer[0].path : null,
                    }

                    const saveAnswer = await apply_job_answer.create(payloadSave)
                    if (!saveAnswer) {
                        return resolve({ error: true, result: { message: 'gagal menyimpan pertanyaan' } })
                    }
                    sttsPost = true
                } else {
                    // sudah melakuan jawaban jadi update
                    if (data.files.file_answer) {
                        if (checkAnsware?.file) {
                            console.log(checkAnsware?.file?.split(configEnv.base_url)[1]);
                            fs.unlink(checkAnsware?.file?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    const payloadUpdate = {
                        answer: data.body.answer ? data.body.answer : null,
                        file: data.files.file_answer ? configEnv.base_url + data.files.file_answer[0].path : null,
                    }
                    const updateAnswer = await checkAnsware.update(payloadUpdate)
                    if (!updateAnswer) {
                        return resolve({ error: true, result: { message: 'gagal update pertanyaan' } })
                    }
                    sttsPost = true

                }

                if (sttsPost) {
                    return resolve({
                        error: null, result: {
                            message: 'success',
                            data: {
                                job_post_id: data.body.job_post_id,
                                pretest_modul_detail_id: data.pretest_modul_detail_id,
                            }
                        }
                    })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static finishAnswer(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // check type modul
                const getType = await pretest_modul_detail.findByPk(data.pretest_modul_detail_id)
                if (!getType) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                // get category
                const getCategory = await master_category.findByPk(getType.category_id)

                // get count diration
                const getTempTime = await temporary_countdown.findOne({
                    where: {
                        job_seeker_id: data.job_seeker_id,
                        job_post_id: data.job_post_id,
                        pretest_modul_detail_id: data.pretest_modul_detail_id,
                    }
                })

                let duration = 0
                if (getTempTime) {

                    const startTime = moment.utc(getTempTime.start_time).format('YYYY-MM-DD HH:mm:ss')
                    const endTime = moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
                    duration = moment.utc(moment(endTime, "YYYY-MM-DD HH:mm:ss").diff(moment(startTime, "YYYY-MM-DD HH:mm:ss"))).format("HH:mm:ss");

                }

                let payload = {
                    id: uuidv4(),
                    job_seeker_id: data.job_seeker_id,
                    job_post_id: data.job_post_id,
                    pretest_modul_detail_id: data.pretest_modul_detail_id,
                    duration: duration
                }
                var scores = null
                if (getType.type == "Modul Pilihan Ganda") {
                    let finalyScore
                    const getAnswer = await apply_job_answer.findAll({
                        where: {
                            job_seeker_id: data.job_seeker_id,
                            job_post_id: data.job_post_id,
                            pretest_modul_detail_id: data.pretest_modul_detail_id
                        }
                    })
                    if (!getAnswer) {
                        return resolve({ error: true, restult: { message: 'data tidak ditemukan' } })
                    }
                    let countTrue = 0;

                    for (let i = 0; i < getAnswer.length; i++) {
                        const element = getAnswer[i].dataValues.answer;

                        const checkAnswer = await freetest_multiple_choice_answer.findAll({
                            where: {
                                freetest_question_id: getAnswer[i].dataValues.pretest_question_id,
                                alphabet: getAnswer[i].dataValues.answer
                            }
                        })

                        //count answer true
                        checkAnswer.forEach(value => {
                            if (value.is_correction == 1) { // Ganti dengan kondisi yang sesuai dengan struktur objek Anda
                                countTrue++;
                            }
                        });
                    }
                    const getCountQuestion = await freetest_question.findAll({
                        where: {
                            pretest_modul_detail_id: data.pretest_modul_detail_id
                        },
                    })
                    const score = countTrue / getCountQuestion.length * 100 //jumlah true / jumlah soal * 100
                    // result.data.score = score
                    finalyScore = score

                    payload.score = score
                    scores = finalyScore
                }
                // scores = null
                // save table scoree
                const saveScore = await apply_job_score.create(payload)
                if (!saveScore) {
                    return resolve({ error: true, result: { message: 'save score gagal' } })
                }
                // update status apply
                const updateSttsApply = await apply_job.update({
                    status_step: "tahap 1"
                }, {
                    where: {
                        job_seeker_id: data.job_seeker_id,
                        job_post_id: data.job_post_id,
                    }
                })
                let result = {
                    message: 'success',
                    data: {
                        category_name: getCategory?.category_name,
                        score: scores
                    }
                }
                resolve({
                    error: null, result: result
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static getPretestAdmin(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getJobSeekerDatas = await job_seeker.findOne({
                    where: {
                        user_id: data?.decoded?.userId
                    }
                })


                if (!getJobSeekerDatas) return resolve({ error: true, result: { message: "job seeker unregist" } })
                if (!getJobSeekerDatas?.work_position) return resolve({ error: true, result: { message: "The job position field is empty " } })
                // get job spesialist
                const getJobSpesialist = await master_job_specialists.findOne({
                    where: {
                        job_specialist_name: { [Op.like]: getJobSeekerDatas?.work_position }
                    },
                    attributes: ['id']
                })

                const getMasterCategory = await master_category.findAll({
                    where: {
                        type: 'pretest'
                    },
                    order: [['category_name', 'asc']],
                    attributes: ['id', 'category_name']
                })

                if (!getMasterCategory) return resolve({ error: true, result: { message: 'error get list' } })

                const modulParent = await freetest_modul.findOne({
                    where: {
                        created_by: 'admin',
                        job_specialist_id: getJobSpesialist?.id,
                        deletedAt: null
                    },
                    attributes: ['id', 'modul_name']
                })


                if (!modulParent) return resolve({ error: true, result: { message: 'the module is not yet registered' } })

                const getModulChildUsed = await pretest_modul_detail_used.findAll({
                    where: {
                        job_specialist_id: getJobSpesialist?.id,
                    },
                    include: [
                        {
                            model: pretest_modul_detail, as: 'data_modul_detail',
                            attributes: ['id', 'type', 'title_test']
                        }
                    ]
                })


                // get score
                const getScore = await apply_job_score.findAll({
                    where: {
                        job_seeker_id: data?.decoded?.userId
                    }
                })

                const arrData = []
                for (const categoryLoop of getMasterCategory) {

                    const objData = {
                        ...categoryLoop?.dataValues,
                        modul: null,
                        in_review: null,
                        score: null
                    }

                    getModulChildUsed.filter(valDetail => valDetail?.category_id === categoryLoop.id)
                        .forEach(loopDetail => {

                            objData.modul = loopDetail.data_modul_detail

                            if (getScore?.length > 0) {
                                getScore.filter(valScore => valScore?.pretest_modul_detail_id === loopDetail.data_modul_detail?.id)
                                    .forEach(loopScore => {
                                        objData.score = loopScore ? loopScore?.score : null
                                        objData.in_review = loopScore ? false : true
                                    })
                            }
                        })

                    arrData.push(objData)
                }

                return resolve({
                    error: null,
                    result: {
                        message: 'success',
                        data: arrData
                    }
                })

            } catch (error) {
                reject(error)
            }
        })
    }

    static getPretestPreviewAdmin(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const getQuestion = await pretest_modul_detail.findAll({
                    where: {
                        id: data?.params?.pretest_modul_detail_id,
                        deletedAt: null
                    },
                    attributes: ['id', 'type', 'title_test', 'instructions', 'duration', 'deadline']
                })

                if (!getQuestion) return resolve({ error: true, result: { message: 'data tidak ditemukan' } })

                const { rows, count } = await freetest_question.findAndCountAll({
                    where: {
                        pretest_modul_detail_id: data?.params?.pretest_modul_detail_id,
                        deletedAt: null
                    }
                })
                const getAll = {
                    ...getQuestion[0]?.dataValues,
                    count_question: count,
                    job_post_id: data.job_post_id,

                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: getAll
                    }
                })

            } catch (error) {
                reject(error)
            }
        })
    }

    static getPretestQuestionAdmin(data) {
        return new Promise(async (resolve, reject) => {
            try {

                if (!data.queries?.pretest_modul_detail_id) return resolve({ error: true, result: { message: 'pretest_modul_detail_id is required' } })

                // ambil type modul untuk kondisi sort
                const getModulType = await pretest_modul_detail.findOne({
                    where: {
                        id: data.queries?.pretest_modul_detail_id,
                        deletedAt: null
                    }
                })


                let sortQuestion
                if (getModulType) {
                    if (getModulType.type === "Modul Live Recording") {
                        sortQuestion = [['createdAt', 'asc']]
                    }

                }
                const page = Number(data.queries?.paginate);
                const perPage = 5;
                const getQuestion = await pretest_modul_detail.findAll({
                    where: {
                        id: data.queries?.pretest_modul_detail_id,
                        deletedAt: null
                    },
                    include: [
                        {
                            model: freetest_question, as: 'data_question',
                            attributes: ['id', 'question'],
                            where: {
                                deletedAt: null
                            },
                            limit: perPage,
                            offset: (page - 1) * perPage,
                            order: sortQuestion
                        }
                    ],
                    order: [['createdAt', 'asc']],
                    attributes: ['id', 'type', 'duration', 'title_test', 'instructions'],
                })

                // get freetest_multiple_choice_answer
                const getMultipleChoice = await freetest_multiple_choice_answer.findAll({
                    where: {
                        deletedAt: null,
                    },
                    attributes: ['id', 'alphabet', 'text'],
                    order: [['alphabet', 'asc']]
                })

                // get answer
                const getAnswerUser = await apply_job_answer.findAll({
                    where: {
                        job_seeker_id: data?.decoded?.userId
                    }
                })

                const countDownData = await temporary_countdown.findOne({
                    where: {
                        pretest_modul_detail_id: data.queries?.pretest_modul_detail_id,
                        job_seeker_id: data?.decoded?.userId
                    },
                    attributes: ['start_time', 'end_time']
                })

                if (getQuestion?.length < 1) return resolve({ error: true, result: { message: "The question is not yet available" } })

                const allData = {
                    id: getQuestion[0]?.dataValues.id,
                    title_test: getQuestion[0]?.dataValues.title_test,
                    type_test: getQuestion[0]?.dataValues.type,
                    instructions: getQuestion[0]?.dataValues.instructions,
                    question: []
                }
                getQuestion.forEach(valQuestion => {

                    for (const loopQuestion of valQuestion?.data_question) {
                        const objQuestion = {
                            id: loopQuestion?.id,
                            question: loopQuestion?.question,
                            multiple_choise_question: null,
                            answer: null
                        }


                        const countMutlipleChoise = getMultipleChoice.filter(valMultiple => valMultiple?.freetest_question_id === loopQuestion?.id)

                        if (countMutlipleChoise?.length > 0) {
                            countMutlipleChoise.forEach(multipleChoise => {
                                objQuestion.multiple_choise_question = {
                                    alphabet: multipleChoise?.alphabet,
                                    text: multipleChoise?.text,
                                }
                            });
                        }


                        // get answer
                        const countAnswer = getAnswerUser.filter(valAnser => valAnser?.pretest_question_id === loopQuestion?.id)

                        if (countAnswer?.length > 0) {
                            countAnswer.forEach(answers => {
                                objQuestion.answer = answers.answer ? answers.answer : answers.file
                            });
                        }

                        allData.question.push(objQuestion)
                    }

                })


                // get timer
                let countdowns
                // cek apakah sudah ada data di temporary_countdown
                if (!countDownData) {
                    // get countdown
                    const startTime = moment();
                    // Menambahkan waktu dengan format menit
                    const endTime = startTime.clone().add(getQuestion[0]?.dataValues?.duration, 'minutes');
                    const payloadTemporaryCountDown = {
                        id: uuidv4(),
                        pretest_modul_detail_id: data.queries?.pretest_modul_detail_id,
                        job_seeker_id: data?.decoded?.userId,
                        start_time: moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
                        end_time: moment(endTime).format('YYYY-MM-DD HH:mm:ss')
                    }

                    await temporary_countdown.create(payloadTemporaryCountDown)
                    countdowns = {
                        start_time: moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
                        end_time: moment(endTime).format('YYYY-MM-DD HH:mm:ss')
                    }
                } else {

                    countdowns = {
                        start_time: moment(countDownData.dataValues.start_time).format('YYYY-MM-DD HH:mm:ss'),
                        end_time: moment(countDownData.dataValues.endTime).format('YYYY-MM-DD HH:mm:ss')
                    }
                    // countdowns.start_time = moment(countDownData.dataValues.start_time).format('YYYY-MM-DD HH:mm:ss')
                    // countdowns.end_time = moment(countDownData.dataValues.end_time).format('YYYY-MM-DD HH:mm:ss')
                }


                const countData = await freetest_question.count({
                    where: {
                        pretest_modul_detail_id: data.queries?.pretest_modul_detail_id,
                        deletedAt: null

                    },
                })
                const count = countData / 5
                let paginate = []
                for (let i = 0; i < count; i++) {
                    const element = i + 1;
                    paginate.push(element)

                }

                resolve({
                    error: null, result: {
                        message: 'success',
                        data: {
                            pagiante: paginate,
                            pages: page,
                            countdown: countdowns,
                            ...allData
                        }
                    }
                })

            } catch (error) {
                reject(error)
            }
        })
    }

    static answerPretestQuestionAdmin(data) {
        return new Promise(async (resolve, reject) => {
            try {



                // get seeker data
                const getJobSeekerDatas = await job_seeker.findOne({
                    where: {
                        user_id: data?.decoded?.userId
                    }
                })


                if (!getJobSeekerDatas) return resolve({ error: true, result: { message: "job seeker unregist" } })
                if (!getJobSeekerDatas?.work_position) return resolve({ error: true, result: { message: "The job position field is empty " } })


                // get job_specialist_id
                const getJobSpesialist = await master_job_specialists.findOne({
                    where: {
                        job_specialist_name: { [Op.like]: getJobSeekerDatas?.work_position }
                    },
                    attributes: ['id']
                })


                const checkAnsware = await apply_job_answer.findOne({
                    where: {
                        job_seeker_id: data?.decoded?.userId,
                        pretest_question_id: data.body.pretest_question_id,
                        job_specialist_id: getJobSpesialist?.id
                    }
                })



                let sttsPost = false
                if (!checkAnsware) {

                    console.log({ log_answer: 'Create new' })

                    // belum melakuan jawaban jadi create
                    const payloadSave = {
                        id: nanoid(),
                        job_seeker_id: data?.decoded?.userId,
                        pretest_question_id: data.body.pretest_question_id,
                        pretest_modul_detail_id: data.body?.pretest_modul_detail_id,
                        answer: data?.body?.answer ? data?.body?.answer : null,
                        file: data?.files?.file_answer ? configEnv.base_url + data?.files?.file_answer?.[0]?.path : null,
                        job_specialist_id: getJobSpesialist?.id
                    }

                    await apply_job_answer.create(payloadSave)
                    sttsPost = true
                } else {

                    console.log({ log_answer: 'Update' })
                    // sudah melakuan jawaban jadi update
                    if (data?.files?.file_answer) {
                        if (checkAnsware?.file) {
                            console.log(checkAnsware?.file?.split(configEnv.base_url)[1]);
                            fs.unlink(checkAnsware?.file?.split(configEnv.base_url)[1], (err) => {
                                if (err) {
                                    console.error('Error saat menghapus file:', err);
                                    return;
                                }
                                console.log('hapus file success dan update success');
                            });
                        }
                    }
                    const payloadUpdate = {
                        answer: data.body.answer ? data.body.answer : null,
                        file: data.files.file_answer ? configEnv.base_url + data.files.file_answer[0].path : null,
                    }
                    await checkAnsware.update(payloadUpdate)

                    sttsPost = true

                }

                if (sttsPost) return resolve({ error: null, result: { message: 'success' } })

            } catch (error) {

                reject(error)
            }
        })
    }

    static finishPretestQuestionAdmin(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // check type modul
                const getType = await pretest_modul_detail.findByPk(data.body?.pretest_modul_detail_id)
                if (!getType) return resolve({ error: true, result: { message: 'id tidak valid' } })

                // get category
                await master_category.findByPk(getType.category_id)

                // get count diration
                const getTempTime = await temporary_countdown.findOne({
                    where: {
                        job_seeker_id: data?.decoded?.userId,
                        pretest_modul_detail_id: data.body?.pretest_modul_detail_id,
                    }
                })

                let duration = 0
                if (getTempTime) {

                    const startTime = moment.utc(getTempTime.start_time).format('YYYY-MM-DD HH:mm:ss')
                    const endTime = moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
                    duration = moment.utc(moment(endTime, "YYYY-MM-DD HH:mm:ss").diff(moment(startTime, "YYYY-MM-DD HH:mm:ss"))).format("HH:mm:ss");

                }

                let payload = {
                    id: uuidv4(),
                    job_seeker_id: data?.decoded?.userId,
                    pretest_modul_detail_id: data.body?.pretest_modul_detail_id,
                    duration: duration
                }
                var scores = null
                if (getType.type == "Modul Pilihan Ganda") {
                    let finalyScore
                    const getAnswer = await apply_job_answer.findAll({
                        where: {
                            job_seeker_id: data?.decoded?.userId,
                            pretest_modul_detail_id: data.body?.pretest_modul_detail_id,
                        }
                    })
                    if (!getAnswer) {
                        return resolve({ error: true, restult: { message: 'data tidak ditemukan' } })
                    }
                    let countTrue = 0;

                    for (let i = 0; i < getAnswer.length; i++) {
                        // const element = getAnswer[i].dataValues.answer;

                        const checkAnswer = await freetest_multiple_choice_answer.findAll({
                            where: {
                                freetest_question_id: getAnswer[i].dataValues.pretest_question_id,
                                alphabet: getAnswer[i].dataValues.answer
                            }
                        })

                        //count answer true
                        checkAnswer.forEach(value => {
                            if (value.is_correction == 1) { // Ganti dengan kondisi yang sesuai dengan struktur objek Anda
                                countTrue++;
                            }
                        });
                    }
                    const getCountQuestion = await freetest_question.findAll({
                        where: {
                            pretest_modul_detail_id: data.body?.pretest_modul_detail_id,
                        },
                    })
                    const score = countTrue / getCountQuestion.length * 100 //jumlah true / jumlah soal * 100
                    // result.data.score = score
                    finalyScore = score

                    payload.score = score
                    scores = finalyScore
                }
                // scores = null
                // save table scoree
                await apply_job_score.create(payload)

                return resolve({ error: null, result: { message: 'success' } })

            } catch (error) {
                console.log(error)
                reject(error)
            }
        })
    }
}
module.exports = questionHelper