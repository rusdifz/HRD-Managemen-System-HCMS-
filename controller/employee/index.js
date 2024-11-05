const { sequelize, freetest_modul } = require("../../models/index")
const employeeHelper = require('../../helper/employee')
const Validator = require("fastest-validator");
const validates = new Validator();
const moment = require('moment')
module.exports = {


    async getListEmploye(req, res) {
        try {
            const { paginate } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await employeeHelper.getListEmploye({ job_provider_id: providerId, params: req?.query, paginate: paginate })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async getDetailEmployee(req, res) {
        try {
            const { employeeid } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await employeeHelper.getDetailEmployee({ job_provider_id: providerId, employee_id: employeeid })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
            // console.log(employeeid);
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    // api for admin
    async adminGetDetailEmployee(req, res) {
        try {
            const { employeeid } = req.params
            // const { userId, providerId } = req.decoded
            const { error, result } = await employeeHelper.adminGetDetailEmployee({ employee_id: employeeid })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
            // console.log(employeeid);
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async downloadEmployee(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { error, result } = await employeeHelper.downloadEmployee({ job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.setHeader('Content-Disposition', 'attachment; filename=employee_master.xlsx');
            res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.send(result)
            // res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async compressEmployee(req, res) {
        try {
            const { userId, providerId } = req.decoded
            // console.log(providerId);
            // const providerId = "07PvJzorl86vpZmVMFKNG"
            const { error, result } = await employeeHelper.compressEmployee({ job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.download(result, (err) => {
                if (err) {
                    console.error('Failed to download file:', err);
                    res.status(500).send('Failed to download file');
                }
            });

            // res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async downloadDataEmployeeZip(req, res) {
        try {

            // console.log(providerId);
            // const providerId = "07PvJzorl86vpZmVMFKNG"
            const { error, result } = await employeeHelper.downloadDataEmployeeZip({ queries: req?.query })
            if (error) return res.status(400).json(result)
            res.download(result, (err) => {
                if (err) {
                    console.error('Failed to download file:', err);
                    res.status(500).send('Failed to download file');
                }
            });

            // res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async downloadDocumentById(req, res) {
        try {
            const { employee_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await employeeHelper.downloadDocumentById({ job_provider_id: providerId, employee_id: employee_id })
            if (error) return res.status(400).json(result)
            // Mengatur header respons untuk menentukan tipe konten
            res.setHeader('Content-Disposition', 'attachment; filename="nama_file_diperlukan.pdf"');
            res.setHeader('Content-Type', 'application/pdf');

            // Mengalirkan data file ke respons
            result.data.pipe(res);


        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },


    async getEmployeeFile(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await employeeHelper.getEmployeeFile({ job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async reUploadEmployeeFile(req, res) {
        try {
            const { type_attachment } = req.params
            const { userId } = req.decoded
            const { error, result } = await employeeHelper.reUploadEmployeeFile({ job_seeker_id: userId, type_attachment: type_attachment, files: req.files })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async downloadEmployeeFile(req, res) {
        try {
            const { type_attachment } = req.params
            const { userId } = req.decoded
            const { error, result } = await employeeHelper.downloadEmployeeFile({ job_seeker_id: userId, type_attachment: type_attachment })
            if (error) return res.status(400).json(result)
            const fileExtension = result.content_type.split('/').pop();
            res.setHeader('Content-Disposition', `attachment; filename="attachment${moment(new Date()).format('YYYYMMDD')}.${fileExtension}"`);
            res.setHeader('Content-Type', `${result.content_type}`);

            // // Mengalirkan data file ke respons
            const buffer_file = result.buffer
            buffer_file.data.pipe(res);
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async getEmployeeBiodata(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await employeeHelper.getEmployeeBiodata({ job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async updateEmployeeBiodata(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await employeeHelper.updateEmployeeBiodata({ job_seeker_id: userId, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

}

