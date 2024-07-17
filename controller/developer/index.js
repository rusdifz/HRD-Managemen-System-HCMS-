
const develperHelper = require('../../helper/developer')
module.exports = {

    async resetPassword(req, res) {
        try {
            const { error, result } = await develperHelper.resetPassword({ body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    }


}