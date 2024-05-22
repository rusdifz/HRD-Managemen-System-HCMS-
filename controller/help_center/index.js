const helpcenterHelper = require('../../helper/help_center')
const Validator = require("fastest-validator");
const validates = new Validator();

module.exports = {
    async getHelpCenter(req, res) {
        try {
            const { error, result } = await helpcenterHelper.getHelpCenter()
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            req.status(400).json({ message: error.message })
        }
    }
}