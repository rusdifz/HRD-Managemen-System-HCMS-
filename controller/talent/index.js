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

    async talentDetail(req, res) {
        try {

            const { error, result } = await talentHelper.talentDetail({ params: req?.params, decoded: req?.decoded })

            if (error) return res.status(400).json(result)

            return res.status(200).json(result)


        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

}