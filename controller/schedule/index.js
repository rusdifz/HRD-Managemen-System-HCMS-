const { sequelize, job_seeker, job_provider, users } = require("../../models/index")
const scheduleHelper = require('../../helper/schedule')
const Validator = require("fastest-validator");
const validates = new Validator();

module.exports = {

    async getSchedule(req, res) {
        try {
            console.log('date');
            const { month, year, job_post_id } = req.params
            const { userId } = req.decoded
            const { error, result } = await scheduleHelper.getSchedule({ month: month, year: year, job_post_id: job_post_id, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getScheduleTime(req, res) {
        try {
            const { date } = req.query
            const { apply_job_schedule } = req.params
            const { error, result } = await scheduleHelper.getScheduleTime({ apply_job_schedule: apply_job_schedule, date: date })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async pickSchedule(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await scheduleHelper.pickSchedule({ job_seeker_id: userId, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    }

}