const { sequelize, freetest_modul } = require("../../models/index")
const dashboardeHelper = require('../../helper/dashboard')
const Validator = require("fastest-validator");
const validates = new Validator();

module.exports = {

    async getDashboardProvider(req, res) {
        try {
            const { userId, fullnameUser, providerId } = req.decoded
            const { error, result } = await dashboardeHelper.getDashboardProvider({ member_id: userId, job_provider_id: providerId, member_name: fullnameUser, })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async getDashboardSeeker(req, res) {
        try {
            const { userId, fullnameUser, mitraId } = req.decoded
            const { error, result } = await dashboardeHelper.getDashboardSeeker({ job_seeker_id: userId, job_seeker_name: fullnameUser, mitra_id: mitraId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },
    async getDashboardMitra(req, res) {
        try {
            const { error, result } = await dashboardeHelper.getDashboardMitra({ decoded: req?.decoded, queries: req?.query })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

}