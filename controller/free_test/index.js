const { sequelize, freetest_modul } = require("../../models/index")
const masterFreeTestHelper = require('../../helper/free_test')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {
    //======================== revisi =============================
    async createModul(req, res) {
        try {
            const { pretest_modul_id } = req.params
            const { providerId } = req.decoded
            let msgResponse
            if (pretest_modul_id) {
                const schema = {
                    modul_name: "string",
                }
                const checkValidate = validates.validate(req.body, schema)

                let msgvalidate = []
                if (checkValidate.length > 0) {
                    for (let i = 0; i < checkValidate.length; i++) {
                        const validate = checkValidate[i]?.message;
                        msgvalidate.push({ validate })
                    }
                    return res.status(400).json({ message: 'error', error_validate: msgvalidate })
                }
                // jika kondisi sudah ada maka update modul name
                const { error, result } = await masterFreeTestHelper.updateModulName({ pretest_modul_id: pretest_modul_id, body: req.body })
                if (error) return res.status(400).json(result)
                msgResponse = result
            }
            else {
                // create baru
                const { error, result } = await masterFreeTestHelper.crateModul({ job_provider_id: providerId })
                if (error) return res.status(400).json(result)
                msgResponse = result
            }

            res.status(200).json(msgResponse)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getModul(req, res) {
        try {
            const { providerId } = req.decoded
            const { job_post_id } = req.params
            const { error, result } = await masterFreeTestHelper.getModul({ job_provider_id: providerId, job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async deleteModul(req, res) {
        try {
            const { pretest_modul_id } = req.params
            const { error, result } = await masterFreeTestHelper.deleteModul({ pretest_modul_id: pretest_modul_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async postFreeTest(req, res) {
        try {
            console.log('=====');
            const { pretest_modul_id } = req.params
            const { providerId } = req.decoded
            const schema = {
                category_id: "string",
                type: "string",
                title_test: "string",
                instructions: { type: "string", min: 3, max: 2000 },
                logo: "string",
                duration: "string",
                deadline: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }
            // update
            const { error, result } = await masterFreeTestHelper.saveDetailModul({ pretest_modul_id: pretest_modul_id, body: req.body })
            if (error) return res.status(400).json(result);

            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async getFreeTest(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await masterFreeTestHelper.getFreeTest({ pretest_modul_detail_id: pretest_modul_detail_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async updateModulDetail(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const schema = {
                category_id: "string",
                type: "string",
                title_test: "string",
                instructions: "string",
                logo: "string",
                duration: "string",
                deadline: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }

            const { error, result } = await masterFreeTestHelper.updateModulDetail({ body: req.body, pretest_modul_detail_id: pretest_modul_detail_id })
            if (error) return res.status(400).json(result)
            return res.status(200).json(result)
            // console.log(req.body);
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getModulDetail(req, res) {
        try {
            const { pretest_modul_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await masterFreeTestHelper.getModulDetail({ pretest_modul_id: pretest_modul_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async deleteModulDetail(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const { result, error } = await masterFreeTestHelper.deleteModulDetail({ pretest_modul_detail_id: pretest_modul_detail_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async pickModul(req, res) {
        try {
            const { job_post_id } = req.params
            const { providerId } = req.decoded
            const schema = {
                pretest_modul_id: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }

            const { error, result } = await masterFreeTestHelper.pickModul({ job_post_id: job_post_id, job_provider_id: providerId, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async pickModulDetail(req, res) {
        try {
            const { job_post_id } = req.params
            const { providerId } = req.decoded
            const schema = {
                category_id: "string",
                pretest_modul_detail: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }

            const { error, result } = await masterFreeTestHelper.pickModulDetail({ job_post_id: job_post_id, job_provider_id: providerId, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'erro' })
        }
    }

}