const Validator = require("fastest-validator");
const validates = new Validator();
const questionHelper = require('../../helper/question_answer')
module.exports = {
    async getPreTest(req, res) {
        try {
            const { job_post_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await questionHelper.getPreTest({ job_post_id: job_post_id, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },
    async getPreviewQuestion(req, res) {
        try {
            const { job_post_id, pretest_modul_detail_id } = req.params
            const { error, result } = await questionHelper.getPreviewQuestion({ pretest_modul_detail_id: pretest_modul_detail_id, job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },
    async getQuestion(req, res) {
        try {
            const { userId } = req.decoded
            const { job_post_id, pretest_modul_detail_id, paginate } = req.params
            const { error, result } = await questionHelper.getQuestion({ pretest_modul_detail_id: pretest_modul_detail_id, paginate: paginate, job_post_id: job_post_id, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },
    async postAnswer(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await questionHelper.postAnswer({ pretest_modul_detail_id: pretest_modul_detail_id, job_seeker_id: userId, body: req.body, files: req.files })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },
    async finishAnswer(req, res) {
        try {
            const { job_post_id, pretest_modul_detail_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await questionHelper.finishAnswer({ job_seeker_id: userId, job_post_id: job_post_id, pretest_modul_detail_id: pretest_modul_detail_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

}