const inboxHelper = require('../../helper/inbox')
const Validator = require("fastest-validator");
const validates = new Validator();

const moment = require('moment')
module.exports = {


    async getParentMessage(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.getParent({ job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },
    async getParentMessageProvider(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.getParentMessageProvider({ member_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    async getDetailMessage(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.getDetailMessage({ job_seeker_id: userId, room_message_id: room_message_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async getDetailMessageProvider(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.getDetailMessageProvider({ member_id: userId, room_message_id: room_message_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async replyMessage(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.replyMessage({ job_seeker_id: userId, room_message_id: room_message_id, body: req.body, files: req?.files })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async replyMessageProvider(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.replyMessageProvider({ member_id: userId, job_provider_id: providerId, room_message_id: room_message_id, body: req.body, files: req?.files })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async createMessageProvider(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.createMessageProvider({ member_id: userId, body: req.body, files: req?.files, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async listEmployee(req, res) {
        try {
            const { room_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.listEmployee({ member_id: userId, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async downloadFileInbox(req, res) {
        try {
            const { detail_message_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await inboxHelper.downloadFileInbox({ detail_message_id: detail_message_id })
            if (error) return res.status(400).json(result)
            // res.status(200).json(result)
            const fileExtension = result.content_type.split('/').pop();
            res.setHeader('Content-Disposition', `attachment; filename="attachment${moment(new Date()).format('YYYYMMDD')}.${fileExtension}"`);
            res.setHeader('Content-Type', `${result.content_type}`);

            // // Mengalirkan data file ke respons
            const buffer_file = result.buffer
            buffer_file.data.pipe(res);
            // res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },



}