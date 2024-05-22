const { sequelize, job_seeker, job_provider, users, employee } = require("../../models/index")
const notificationHelper = require('../../helper/notification')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {

    async blashNotification(req, res) {
        try {
            const { providerId, userId, fullnameUser } = req.decoded
            const { error, result } = await notificationHelper.blashNotification({ body: req?.body, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async employeeListNotification(req, res) {
        try {
            const { providerId, userId, fullnameUser } = req.decoded
            const { error, result } = await notificationHelper.employeeListNotification({ job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async listNotification(req, res) {
        try {
            const { providerId, userId, fullnameUser } = req.decoded
            const { error, result } = await notificationHelper.listNotification({ params: req.query, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async listNotificationSeeker(req, res) {
        try {
            const { userId, fullnameUser } = req.decoded
            const { error, result } = await notificationHelper.listNotificationSeeker({ params: req.query, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async readNotificationSeeker(req, res) {
        try {
            const { userId, fullnameUser } = req.decoded
            const { notification_id } = req.params
            const { error, result } = await notificationHelper.readNotificationSeeker({ notification_id: notification_id, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async readNotification(req, res) {
        try {
            console.log('edit');
            const { userId, fullnameUser } = req.decoded
            const { notification_id } = req.params
            const { error, result } = await notificationHelper.readNotificationSeeker({ notification_id: notification_id, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    }

}