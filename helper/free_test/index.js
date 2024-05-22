const { sequelize, master_category, freetest_modul, freetest_question, freetest_multiple_choice_answer, pretest_modul_detail, pretest_modul_used, pretest_modul_detail_used } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const masterDataFreeTestHelper = require('../../helper/master_data/free_test')

class masterFreeTestHelper {

    static crateModul(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const payload = {
                    id: nanoid(),
                    job_provider_id: data.job_provider_id
                }
                const saveModul = await freetest_modul.create(payload)
                if (!saveModul) {
                    return resolve({ error: true, result: { message: 'save modul gagal' } })
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        pretest_modul_id: payload.id,
                    }
                })
                // console.log(data);
            } catch (error) {
                reject(error)
            }
        })
    }

    static getModul(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // get master data
                const { error, result } = await masterDataFreeTestHelper.getMasterTypTest()
                const getData = await freetest_modul.findAll({
                    where: { job_provider_id: data.job_provider_id, deletedAt: null },
                    attributes: ['id', 'modul_name', 'active', 'createdAt']
                },
                )
                if (!getData) {
                    return resolve({
                        error: null,
                        result: {
                            message: 'success',
                            data: []
                        }
                    })
                }


                // masukan modul ke pickmodul
                const pickModul = await freetest_modul.findOne({
                    where: { job_provider_id: data.job_provider_id, active: 'Active' },
                    attributes: ['id', 'modul_name', 'active', 'createdAt']
                })

                if (pickModul) {
                    const checkData = await pretest_modul_used.findOne({
                        where: {
                            job_provider_id: data.job_provider_id,
                            job_post_id: data.job_post_id
                        }
                    })
                    if (checkData) {
                        //    update
                        const updateModulPick = await checkData.update({
                            pretest_modul_id: pickModul?.id
                        })
                    } else {

                        // save baru
                        const saveModulPick = await pretest_modul_used.create({
                            id: nanoid(),
                            job_provider_id: data.job_provider_id,
                            job_post_id: data.job_post_id,
                            pretest_modul_id: pickModul?.id

                        })
                    }

                    // get detail modul 
                    const getModulDetail = await pretest_modul_detail.findAll({
                        where: {
                            pretest_modul_id: pickModul?.id,
                            active: 'Active'
                        },
                        attributes: ['id', 'category_id']
                    })
                    if (getModulDetail) {
                        for (let z = 0; z < getModulDetail.length; z++) {
                            // const element = getModulDetail[z];
                            const checkModulDetailUser = await pretest_modul_detail_used.findOne({
                                where: {
                                    job_provider_id: data.job_provider_id,
                                    job_post_id: data.job_post_id,
                                    category_id: getModulDetail[z]?.category_id
                                }
                            })

                            if (checkModulDetailUser) {
                                console.log('update');
                                // update
                                const updateDetailModulUser = await checkModulDetailUser.update({
                                    pretest_modul_detail: getModulDetail[z]?.id
                                })
                                if (!updateDetailModulUser) {
                                    return resolve({ error: true, result: { message: 'pilih detail modul gagal' } })
                                }
                                // active modul detail new
                                const activeModulDetail = await pretest_modul_detail.update({
                                    active: "Active"
                                }, {
                                    where: {
                                        id: getModulDetail[z]?.id
                                    }
                                })
                            } else {
                                console.log('create');
                                // new row
                                const payload = {
                                    id: nanoid(),
                                    job_provider_id: data.job_provider_id,
                                    job_post_id: data.job_post_id,
                                    category_id: getModulDetail[z]?.category_id,
                                    pretest_modul_detail: getModulDetail[z]?.id
                                }
                                const saveModulDetailUsed = await pretest_modul_detail_used.create(payload)
                                if (!saveModulDetailUsed) {
                                    return resolve({ error: true, result: { message: 'pilih detail modul gagal' } })
                                }

                                // active modul detail 
                                const activeModulDetail = await pretest_modul_detail.update({
                                    active: "Active"
                                }, {
                                    where: {
                                        id: getModulDetail[z]?.id
                                    }
                                })
                            }

                        }
                    }
                }

                let dataAll = []
                let arrCategory = []
                for (let i = 0; i < getData.length; i++) {
                    const pretest_modul_id = getData[i]?.dataValues?.id;
                    let objData = {
                        pretest_modul_id: pretest_modul_id,
                        modul_name: getData[i]?.dataValues?.modul_name,
                        created_at: getData[i]?.dataValues?.createdAt,
                        active: getData[i]?.dataValues?.active,
                        // category: []
                        category: new Set()

                    }
                    // get  modul detail
                    const getDetail = await pretest_modul_detail.findAll({
                        where: {
                            pretest_modul_id: pretest_modul_id
                        },
                        attributes: ['id', 'category_id']
                    })
                    // getDetail.forEach(async (val) => {
                    for (let x = 0; x < getDetail.length; x++) {
                        const getCategory = await master_category.findAll({
                            where: { id: getDetail[x].dataValues.category_id, type: 'pretest' },
                            attributes: ['id', 'category_name'],
                            order: [['createdAt', 'asc']]
                        })


                        getCategory.forEach(category => {
                            const category_name = category.category_name
                            // objData.category.push({ category_name })
                            objData.category.add(category_name)
                        });

                    };
                    objData.category = Array.from(objData.category).map(category_name => ({ category_name }));
                    dataAll.push(objData);
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        data: dataAll,
                        master_data: result
                    }
                })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static deleteModul(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // delete master modul
                const deleteModulMaster = await freetest_modul.update(
                    {
                        deletedAt: new Date()
                    },
                    {
                        where: {
                            id: data.pretest_modul_id
                        }
                    })

                if (!deleteModulMaster) {
                    return resolve({ error: true, result: { message: 'id invalid' } })
                }
                const getMasterModul = await pretest_modul_detail.findAll({
                    pretest_modul_id: data.pretest_modul_id
                })

                for (let i = 0; i < getMasterModul.length; i++) {
                    const pretest_modul_detail_id = getMasterModul[i]?.dataValues?.id;
                    const getQuestion = await freetest_question.findAll({
                        pretest_modul_detail_id: pretest_modul_detail_id
                    })
                    // console.log(getMasterModul[i].dataValues.type);
                    if (getQuestion && getMasterModul[i].dataValues.type === "Modul Pilihan Ganda") {
                        for (let i = 0; i < getQuestion.length; i++) {
                            const freetest_question_id = getQuestion[i]?.dataValues?.id;

                            const deleteMulpleChoise = await freetest_multiple_choice_answer.update({
                                deletedAt: new Date()
                            }, {
                                where: {
                                    freetest_question_id: freetest_question_id
                                }
                            })

                        }
                    }

                    // delete question
                    const deleteQuestion = await freetest_question.update({
                        deletedAt: new Date()
                    }, {
                        where: {
                            pretest_modul_detail_id: pretest_modul_detail_id
                        }
                    })

                }

                // delete modul  detail
                const deleteModul = await pretest_modul_detail.update({
                    deletedAt: new Date()
                }, {
                    where: {
                        pretest_modul_id: data.pretest_modul_id
                    }
                })


                if (!deleteModul) {
                    return resolve({ error: true, result: { message: 'hapus modul gagal' } })
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static updateModulName(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const updateModulName = await freetest_modul.update({
                    modul_name: data.body.modul_name
                }, {
                    where: {
                        id: data.pretest_modul_id
                    }
                })
                if (!updateModulName) {
                    return resolve({ error: true, result: { message: 'update modul name gagal' } })
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        pretest_modul_id: data.pretest_modul_id,
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }

    static saveDetailModul(data) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log(data);
                const payload = {
                    id: nanoid(),
                    pretest_modul_id: data.pretest_modul_id,
                    category_id: data.body.category_id,
                    type: data.body.type,
                    title_test: data.body.title_test,
                    instructions: data.body.instructions,
                    logo: data.body.logo,
                    duration: data.body.duration,
                    deadline: data.body.deadline,
                    active: "Unactive"
                }
                const saveData = await pretest_modul_detail.create(payload)
                if (!saveData) {
                    return resolve({ error: true, result: ({ message: 'simpan  detail modul gagal' }) })
                }

                // save pilihan essay dkk
                if (data?.body?.question && data?.body?.question?.length > 0) {
                    for (let i = 0; i < data?.body?.question?.length; i++) {
                        const questions = data.body.question[i];
                        const payloadSend = {
                            id: nanoid(),
                            pretest_modul_detail_id: payload.id,
                            question: questions
                        }
                        const saveQuestion = await freetest_question.create(payloadSend)

                    }
                }

                // save pilihan ganda
                if (data?.body?.multiple_choice && data?.body?.multiple_choice?.length > 0) {
                    for (let i = 0; i < data?.body?.multiple_choice.length; i++) {
                        const element = data?.body?.multiple_choice[i];
                        const questions = data?.body?.multiple_choice[i]?.question;
                        const payloadSend = {
                            id: nanoid(),
                            pretest_modul_detail_id: payload.id,
                            question: questions
                        }
                        const saveQuestion = await freetest_question.create(payloadSend)
                        element.options.forEach(async (elements) => {
                            const saveMultipleChoice = await freetest_multiple_choice_answer.create({
                                id: nanoid(),
                                freetest_question_id: payloadSend.id,
                                alphabet: elements.alphabet,
                                text: elements.text,
                                is_correction: elements.is_correction,
                            })
                        });
                    }
                }
                resolve({
                    error: null, result: {
                        message: 'success',
                        freetest_modul_id: data.freetest_modul_id
                    }
                })
            } catch (error) {
                reject(error)
            }
        })
    }
    static getModulDetail(data) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log(nanoid(), '====');
                const getModulName = await freetest_modul.findByPk(data.pretest_modul_id, {
                    attributes: ['modul_name']
                })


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

                let getAll = []
                for (let i = 0; i < getMasterCategory.length; i++) {
                    const category_id = getMasterCategory[i]?.dataValues?.id;

                    const getModul = await pretest_modul_detail.findAll({
                        where: {
                            pretest_modul_id: data.pretest_modul_id,
                            category_id: category_id,
                            deletedAt: null
                        },
                        attributes: ['id', 'type', 'title_test', 'logo', 'active'],
                        order: [['id', 'asc']]
                    })

                    const objAll = {
                        ...getMasterCategory[i].dataValues,
                        modul: getModul ? getModul : "null"
                    }
                    getAll.push(objAll)

                }

                resolve({ error: null, result: { message: 'success', data: { modul_name: getModulName ? getModulName.modul_name : null, detail: getAll } } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }
    static getFreeTest(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // get master data type
                const { error, result } = await masterDataFreeTestHelper.getMasterTypTest()
                if (error) {
                    return resolve({ error: true, result: result })
                }
                //   get master category
                const { errors, results } = await masterDataFreeTestHelper.getMasterCategor()
                if (errors) {
                    return resolve({ error: true, result: results })
                }
                //   get master duration
                const { errorss, resultss } = await masterDataFreeTestHelper.getMasterDuration()
                if (errors) {
                    return resolve({ error: true, result: results })
                }

                if (data.pretest_modul_detail_id) {

                    // check type modul
                    const getDetailModul = await pretest_modul_detail.findByPk(data.pretest_modul_detail_id, {
                        attributes: ['id', 'category_id', 'type', 'title_test', 'instructions', 'logo', 'duration', 'deadline', 'active']
                    })
                    if (!getDetailModul) {
                        return resolve({ error: true, result: 'id tidak valid' })
                    }

                    const dataALl = {
                        category_id: getDetailModul.category_id,
                        type: getDetailModul.type,
                        title_test: getDetailModul.title_test,
                        instructions: getDetailModul.instructions,
                        logo: getDetailModul.logo,
                        duration: getDetailModul.duration,
                        deadline: getDetailModul.deadline,
                    }

                    // get question
                    const getQuestion = await freetest_question.findAll({
                        where: {
                            pretest_modul_detail_id: data.pretest_modul_detail_id,
                            deletedAt: null
                        },
                        attributes: ['id', 'pretest_modul_detail_id', 'question']
                    })
                    if (!getQuestion) {
                        return resolve({ error: true, result: 'id tidak valid' })
                    }
                    let arrQuestion = []
                    if (getDetailModul?.type === "Modul Pilihan Ganda") {

                        // jika type pilihan ganda maka ambil pilihan gandanya
                        for (let i = 0; i < getQuestion.length; i++) {
                            const pretest_question_id = getQuestion[i].id;
                            const getChoiseQuestion = await freetest_multiple_choice_answer.findAll({
                                where: {
                                    freetest_question_id: pretest_question_id
                                },
                                attributes: ['id', 'freetest_question_id', 'alphabet', 'text', 'is_correction'],
                                order: [['alphabet', 'asc']]
                            })
                            let option = []
                            const objData = {
                                question: getQuestion[i].question,
                                options: option
                            }
                            getChoiseQuestion.forEach(val => {
                                const objAnswer = {
                                    id: val.id,
                                    alphabet: val.alphabet,
                                    text: val.text,
                                    is_correction: val.is_correction == 0 ? false : true
                                }

                                option.push(objAnswer)
                            });
                            arrQuestion.push(objData)
                        }
                        dataALl.multiple_choice = arrQuestion
                    } else {

                        // kodisi jika type bukan pilihan ganda
                        for (let i = 0; i < getQuestion.length; i++) {
                            arrQuestion.push(getQuestion[i].question)
                        }
                        dataALl.question = arrQuestion
                    }
                    resolve({ error: null, result: { message: 'success', data: dataALl, master_data: { master_type_modul: result, master_category: results, master_duration: resultss } } })
                } else {

                    // jika tidak ada id maka hanya tampilkan master data
                    resolve({ error: null, result: { message: 'success', data: null, master_data: { master_type_modul: result, master_category: results, master_duration: resultss } } })
                }
            } catch (error) {
                reject(error)
            }
        })
    }
    static updateModulDetail(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await pretest_modul_detail.findByPk(data.pretest_modul_detail_id)
                if (!checkData) {
                    return resolve({ error: true, result: { message: 'id tidak valid' } })
                }

                const updateDetailModul = await checkData.update({
                    category_id: data?.body?.category_id,
                    type: data?.body?.type,
                    title_test: data?.body?.title_test,
                    instructions: data?.body?.instructions,
                    logo: data?.body?.logo,
                    duration: data?.body?.duration,
                    deadline: data?.body?.deadline,
                })
                if (!updateDetailModul) {
                    return resolve({ error: true, result: { message: 'update detail modul gagal' } })
                }

                // get data question lama
                const getQuestionOld = await freetest_question.findAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })

                // jika type pilihan ganda maka hapus di table choise answe
                if (checkData.type === "Modul Pilihan Ganda") {
                    for (let i = 0; i < getQuestionOld.length; i++) {
                        const freetest_question_id = getQuestionOld[i]?.dataValues?.id;

                        // delete choise answer
                        const deleteChoise = await freetest_multiple_choice_answer.update({
                            deletedAt: new Date()
                        }, {
                            where: {
                                freetest_question_id: freetest_question_id
                            }
                        })
                    }
                }
                // delete data question lama
                const deleteQuestion = await freetest_question.update({
                    deletedAt: new Date()
                }, {
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })

                if (!deleteQuestion) {
                    return resolve({ error: true, result: { message: 'delete data lama gagal' } })
                }
                // save pilihan essay dkk
                if (data?.body?.question && data?.body?.question?.length > 0) {
                    for (let i = 0; i < data?.body?.question?.length; i++) {
                        const questions = data.body.question[i];
                        const payloadSend = {
                            id: nanoid(),
                            job_post_id: getQuestionOld[0]?.job_post_id,
                            pretest_modul_detail_id: data.pretest_modul_detail_id,
                            question: questions
                        }
                        console.log(payloadSend);
                        const saveQuestion = await freetest_question.create(payloadSend)

                    }
                }

                // save pilihan ganda
                if (data?.body?.multiple_choice && data?.body?.multiple_choice?.length > 0) {
                    for (let i = 0; i < data?.body?.multiple_choice.length; i++) {
                        const element = data?.body?.multiple_choice[i];
                        const questions = data?.body?.multiple_choice[i]?.question;
                        const payloadSend = {
                            id: nanoid(),
                            job_post_id: getQuestionOld[0]?.job_post_id,
                            pretest_modul_detail_id: data.pretest_modul_detail_id,
                            question: questions
                        }
                        const saveQuestion = await freetest_question.create(payloadSend)
                        element.options.forEach(async (elements) => {
                            const saveMultipleChoice = await freetest_multiple_choice_answer.create({
                                id: nanoid(),
                                freetest_question_id: payloadSend.id,
                                alphabet: elements.alphabet,
                                text: elements.text,
                                is_correction: elements.is_correction,
                            })
                        });
                    }
                }
                resolve({ error: null, result: { message: 'success' } })
                console.log(checkData.type);
            } catch (error) {
                reject(error)
            }
        })
    }

    static deleteModulDetail(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getMasterModul = await pretest_modul_detail.findOne({
                    id: data.pretest_modul_detail_id
                })
                if (!getMasterModul) {
                    return resolve({ error: true, result: { message: 'id invalid' } })
                }

                // delete modul 

                const deleteModul = await pretest_modul_detail.update({
                    deletedAt: new Date()
                }, { where: { id: data.pretest_modul_detail_id } })
                if (!deleteModul) {
                    return resolve({ error: true, result: { message: 'hapus modul gagal' } })
                }

                // delete question
                const getMasteruestion = await freetest_question.findAll({
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })
                if (getMasteruestion && getMasterModul.type === "Modul Pilihan Ganda") {
                    for (let i = 0; i < getMasteruestion.length; i++) {
                        const freetest_question_id = getMasteruestion[i].dataValues.id;

                        const deleteMulpleChoise = await freetest_multiple_choice_answer.update({
                            deletedAt: new Date()
                        }, {
                            where: {
                                freetest_question_id: freetest_question_id
                            }
                        })

                    }
                }
                const deleteMasterModul = await freetest_question.update({
                    deletedAt: new Date()
                }, {
                    where: {
                        pretest_modul_detail_id: data.pretest_modul_detail_id
                    }
                })
                if (!deleteMasterModul) {
                    return resolve({ error: true, result: { message: 'hapus pertanyaan gagal' } })
                }

                resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }

    static pickModul(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const checkData = await pretest_modul_used.findOne({
                    where: {
                        job_post_id: data.job_post_id
                    }
                })

                let result = false
                if (checkData) {
                    console.log(checkData.pretest_modul_id, '-----------');
                    // update status modul old
                    const updateModulOld = await freetest_modul.update({
                        active: "Unactive"
                    }, {
                        where: {
                            id: checkData?.pretest_modul_id
                        }
                    })
                    // update
                    const updatePick = await checkData.update({ pretest_modul_id: data.body.pretest_modul_id }, {
                        where: {
                            id: checkData.id
                        }
                    })
                    if (!updatePick) {
                        return resolve({ error: true, result: { message: 'update gagal' } })
                    }

                    // update status modul
                    const updateModul = await freetest_modul.update({
                        active: "Active"
                    }, {
                        where: {
                            id: data.body.pretest_modul_id
                        }
                    })
                    result = true
                } else {
                    // new create
                    const payload = {
                        id: nanoid(),
                        job_provider_id: data.job_provider_id,
                        job_post_id: data.job_post_id,
                        pretest_modul_id: data.body.pretest_modul_id
                    }

                    const savePick = await pretest_modul_used.create(payload)

                    if (!savePick) {
                        return resolve({ error: true, result: { message: 'pilih modul gagal' } })
                    }
                    // update status modul
                    const updateModul = await freetest_modul.update({
                        active: "Active"
                    }, {
                        where: {
                            id: data.body.pretest_modul_id
                        }
                    })
                    result = true
                }
                if (result) {
                    return resolve({ error: null, result: { message: 'success' } })
                }

            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }
    static pickModulDetail(data) {
        return new Promise(async (resolve, reject) => {
            try {
                // check data duplicate
                const checkData = await pretest_modul_detail_used.findOne({
                    where: {
                        job_provider_id: data.job_provider_id,
                        job_post_id: data.job_post_id,
                        category_id: data.body.category_id
                    }
                })

                let msgResponse = false
                if (checkData) {
                    // Unactive modul detail old
                    const unactiveModulDetail = await pretest_modul_detail.update({
                        active: "Unactive"
                    }, {
                        where: {
                            id: checkData.pretest_modul_detail
                        }
                    })


                    const updateDetailModulUser = await checkData.update({
                        pretest_modul_detail: data.body.pretest_modul_detail
                    })
                    if (!updateDetailModulUser) {
                        return resolve({ error: true, result: { message: 'pilih detail modul gagal' } })
                    }
                    // active modul detail new
                    const activeModulDetail = await pretest_modul_detail.update({
                        active: "Active"
                    }, {
                        where: {
                            id: data.body.pretest_modul_detail
                        }
                    })
                    msgResponse = true
                } else {
                    const payload = {
                        id: nanoid(),
                        job_provider_id: data.job_provider_id,
                        job_post_id: data.job_post_id,
                        category_id: data.body.category_id,
                        pretest_modul_detail: data.body.pretest_modul_detail
                    }
                    const saveModulDetailUsed = await pretest_modul_detail_used.create(payload)
                    if (!saveModulDetailUsed) {
                        return resolve({ error: true, result: { message: 'pilih detail modul gagal' } })
                    }

                    // active modul detail 
                    const activeModulDetail = await pretest_modul_detail.update({
                        active: "Active"
                    }, {
                        where: {
                            id: data.body.pretest_modul_detail
                        }
                    })
                    msgResponse = true
                }

                if (msgResponse) {
                    return resolve({ error: null, result: { message: 'success' } })
                }
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }
}
module.exports = masterFreeTestHelper