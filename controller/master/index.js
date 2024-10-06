
const employeeHelper = require('../../helper/employee')
module.exports = {

    async masterEmployee(req, res) {
        try {
            const { error, result } = await employeeHelper.masterEmployee({ decoded: req?.decoded })
            if (error) return res.status(400).json(result)
            return res.status(200).json(result)
        } catch (error) {

        }
    }

}