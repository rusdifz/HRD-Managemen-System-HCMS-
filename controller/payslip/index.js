const payslipQueries = require('../../helper/payslip')
module.exports = {

    async blastPayslip(req, res) {
        try {

            const { error, result } = await payslipQueries.blastPayslip({ queries: req?.query, screet_key: req?.headers.screet_key, body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async payslipFromSeeker(req, res) {
        try {

            const { error, result } = await payslipQueries.payslipFromSeeker({ queries: req?.query})
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async publicPayslipFromSeeker(req, res) {
        try {

            const { error, result } = await payslipQueries.publicPayslipFromSeeker({ params:req?.params, decoded: req?.decoded })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async payslipFromJobProvider(req, res) {
        try {

            const { error, result } = await payslipQueries.payslipFromJobProvider({ queries: req?.query, decoded: req?.decoded, body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },


}