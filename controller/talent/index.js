const talentHelper = require('../../helper/talent')

module.exports = {

    async talentGet(req, res) {
        try {

            const { error, result } = await talentHelper.talentGet({ queries: req?.query, decoded: req?.decoded })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async talentUpdateStatus(req, res) {
        try {

            const { error, result } = await talentHelper.talentUpdateStatus({ params: req?.params, decoded: req?.decoded })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async talentUpdateData(req, res) {
        try {

            const { error, result } = await talentHelper.talentUpdateData({ params: req?.params, body:req?.body,files:req?.files,decoded:req?.decoded })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async talentDetail(req, res) {
        try {

            const { error, result } = await talentHelper.talentDetail({ params: req?.params, decoded: req?.decoded })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async getTalentFromJobProvider(req, res) {
        try {

            const { error, result } = await talentHelper.getTalentFromJobProvider({ queries: req?.query })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async getTalentDetailFromJobProvider(req, res) {
        try {

            const { error, result } = await talentHelper.getTalentDetailFromJobProvider({ params: req?.params })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async inviteTalentFromJobProvider(req, res) {
        try {

            const { error, result } = await talentHelper.inviteTalentFromJobProvider({ decoded: req?.decoded, body: req?.body })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },



}