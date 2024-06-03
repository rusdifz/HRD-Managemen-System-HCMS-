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
            // const { userId } = req.decoded
            const userId = 71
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
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    }


}