const { sequelize, job_seeker, job_provider, users } = require("../../models/index")
const contactHelper = require('../../helper/contract')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {

    async trackingCotract(req, res) {
        try {
            const { userId } = req.decoded

            const { error, result } = await contactHelper.trackingCotract({ user_id: userId })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async downloadTrackingCotract(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await contactHelper.downloadTrackingCotract({ body: req?.body, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            // res.status(200).json(result)
            res.download(result, (err) => {
                if (err) {
                    console.error('Failed to download file:', err);
                    res.status(500).send('Failed to download file');
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async uploadContract(req, res) {
        try {
            const { userId } = req.decoded
            const { tracking_id, batch_remuneration_id } = req.query
            let isSuccess = false
            if (tracking_id) {
                console.log('reupload');
                // const { error, result } = await contactHelper.reUploadContract({ tracking_id: tracking_id, files: req?.files })
                // if (error) return res.status(400).json(result)
                // isSuccess = true
            } else {
                console.log('newupload');
                const { error, result } = await contactHelper.uploadContract({ files: req?.files, user_id: userId, batch_remuneration_id: batch_remuneration_id })
                if (error) return res.status(400).json(result)
                isSuccess = true
            }
            if (isSuccess) return res.status(200).json({ message: 'success' })
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    }


}