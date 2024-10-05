const { sequelize, freetest_modul, employee } = require("../../models/index")
const remunerationHelper = require('../../helper/remunerasi')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {


    async getListEmployee(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { employee_name, batch_remuneration_id } = req.query
            const { error, result } = await remunerationHelper.getListEmployee({ job_provider_id: providerId, params: employee_name, batch_remuneration_id: batch_remuneration_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async pickEmployee(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { batch_remuneration_id } = req?.params

            if (req.body.employee_id.length < 1) return res.status(400).json({ message: 'harap pilih employee terlebih dahulu' })

            // jika ada batch_remuneration_id maka add list remunerasi, jika tidak ada maka bikin batch baru
            if (batch_remuneration_id) {
                const { error, result } = await remunerationHelper.addEmployeeRemuneration({ batch_remuneration_id: batch_remuneration_id, body: req.body })
                if (error) return res.status(400).json(result)
                res.status(200).json(result)
            } else {
                const { error, result } = await remunerationHelper.pickEmployee({ job_provider_id: providerId, member_id: userId, body: req.body })
                if (error) return res.status(400).json(result)
                res.status(200).json(result)
            }
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async detailRemuneration(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { batch_remuneration_id } = req.params
            const { employee_name } = req.query


            // count all employee
            const { count, row } = await employee.findAndCountAll({
                where: {
                    job_provider_id: providerId,
                    is_active: "active"
                }
            })
            // jika tidak ada id di params maka return data null
            if (!batch_remuneration_id) return res.status(200).json({ message: 'success', data: { btn_attacment: false, batch_remuneration_id: null, employee_list: null, count_employee_active: count } })

            const { error, result } = await remunerationHelper.detailRemuneration({ job_provider_id: providerId, batch_remuneration_id: batch_remuneration_id, employee_name: employee_name })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async detailListRemuneration(req, res) {
        try {
            const { remunerasi_detail_id } = req.params
            const { error, result } = await remunerationHelper.detailListRemuneration({ remunerasi_detail_id: remunerasi_detail_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async deleteRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { error, result } = await remunerationHelper.deleteRemuneration({ batch_remuneration_id: batch_remuneration_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async deleteListRemuneration(req, res) {
        try {
            const { remunerasi_detail_id } = req.params
            const { providerId, userAccess } = req.decoded
            const { error, result } = await remunerationHelper.deleteListRemuneration({ remunerasi_detail_id: remunerasi_detail_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async updateListRemuneration(req, res) {
        try {
            const { remunerasi_detail_id } = req.params
            const { error, result } = await remunerationHelper.updateListRemuneration({ remunerasi_detail_id: remunerasi_detail_id, body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async updateRequestTypeRemuneration(req, res) {
        try {
            const { remunerasi_detail_id } = req.params
            const schema = {
                request_type: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }
            const { error, result } = await remunerationHelper.updateRequestTypeRemuneration({ remunerasi_detail_id: remunerasi_detail_id, body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async saveAttachmentRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { error, result } = await remunerationHelper.saveAttachmentRemuneration({ file_attachment: req?.files, batch_remuneration_id: batch_remuneration_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getAttachmentRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { error, result } = await remunerationHelper.getAttachmentRemuneration({ batch_remuneration_id: batch_remuneration_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },
    async deleteAttachmentRemuneration(req, res) {
        try {
            const { attachment_id } = req.params
            const { error, result } = await remunerationHelper.deleteAttachmentRemuneration({ attachment_id: attachment_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async getRemunerationByStatus(req, res) {
        try {
            const { status } = req.query
            const { providerId } = req.decoded
            const { error, result } = await remunerationHelper.getRemunerationByStatus({ status: status, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async requestApprovalRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { providerId } = req.decoded
            const { error, result } = await remunerationHelper.requestApprovalRemuneration({ batch_remuneration_id: batch_remuneration_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async reCreatedRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { providerId } = req.decoded
            const { error, result } = await remunerationHelper.reCreatedRemuneration({ batch_remuneration_id: batch_remuneration_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async sumulationRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { providerId, userAccess } = req.decoded

            const { error, result } = await remunerationHelper.sumulationRemuneration({ batch_remuneration_id: batch_remuneration_id, job_provider_id: providerId, Access_user: userAccess })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
            // res.setHeader('Content-Disposition', 'attachment; filename=employee_master.xlsx');
            // res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            // res.send(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async downloadSumulationRemuneration(req, res) {
        try {
            const { batch_remuneration_id } = req.params
            const { providerId } = req.decoded
            const { error, result } = await remunerationHelper.downloadSumulationRemuneration({ batch_remuneration_id: batch_remuneration_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            // res.status(200).json(result)
            res.download(result);
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    }



}