const { sequelize, job_seeker, job_provider, users, employee } = require("../../models/index")
const selectionHelper = require('../../helper/selection')
const Validator = require("fastest-validator");
const moment = require('moment')
const validates = new Validator();
module.exports = {

    async candidateList(req, res) {
        try {
            const { providerId } = req.decoded
            // hitung body
            let count = 0
            for (let properties in req.body) {
                count = count + 1
            }
            let msgResponse
            if (count === 0) {
                //jika kondisi tidak ada body maka menampilkan master job_opening
                const { error, result } = await selectionHelper.getSelectOption({ job_provider_id: providerId })
                if (error) return res.status(400).json(result)
                msgResponse = result
                console.log('tidak ada body');
            } else {
                //jika kondisi ada body maka menampilkan list job_seeker
                const { error, result } = await selectionHelper.getListCandidate({ job_provider_id: providerId, body: req?.body })
                if (error) return res.status(400).json(result)
                msgResponse = result
            }

            if (msgResponse) return res.status(200).json(msgResponse)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getDetailJobSeeker(req, res) {
        try {
            const { job_seeker_id } = req.params
            const { error, result } = await selectionHelper.getDetailJobSeeker({ job_seeker_id: job_seeker_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getAnswerCandidateList(req, res) {
        try {
            const { job_seeker_id, job_post_id, pretest_modul_detail_id } = req.params
            const { providerId } = req.decoded
            const { error, result } = await selectionHelper.getAnswerCandidateList({ job_seeker_id: job_seeker_id, job_post_id: job_post_id, pretest_modul_detail_id: pretest_modul_detail_id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async downloadFileAnswe(req, res) {
        try {
            const { apply_job_answer_id } = req.params
            const { error, result } = await selectionHelper.downloadFileAnswe({ apply_job_answer_id: apply_job_answer_id })
            if (error) return res.status(400).json(result)
            const fileExtension = result.content_type.split('/').pop();
            res.setHeader('Content-Disposition', `attachment; filename="attachment${moment(new Date()).format('YYYYMMDD')}.${fileExtension}"`);
            res.setHeader('Content-Type', `${result.content_type}`);

            // // Mengalirkan data file ke respons
            const buffer_file = result.buffer
            buffer_file.data.pipe(res);

        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    // api for admin
    async AdminGetAnswerCandidateList(req, res) {
        try {
            const { job_seeker_id, job_post_id, pretest_modul_detail_id } = req.params
            const { error, result } = await selectionHelper.AdminGetAnswerCandidateList({ job_seeker_id: job_seeker_id, job_post_id: job_post_id, pretest_modul_detail_id: pretest_modul_detail_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async inputScoring(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const { error, result } = await selectionHelper.inputScoring({ pretest_modul_detail_id: pretest_modul_detail_id, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async FinishInputScoring(req, res) {
        try {
            const { pretest_modul_detail_id } = req.params
            const { error, result } = await selectionHelper.FinishInputScoring({ pretest_modul_detail_id: pretest_modul_detail_id, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async choiceCandidate(req, res) {
        try {
            console.log(req.body);
            const { error, result } = await selectionHelper.choiceCandidate({ body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async scheduling(req, res) {
        try {
            const { job_post_id, month, year } = req.params
            const { error, result } = await selectionHelper.scheduling({ job_post_id: job_post_id, year: year, month: month })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async saveSchedule(req, res) {
        try {
            const { error, result } = await selectionHelper.saveSchedule({ body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async getGrade(req, res) {
        try {
            const { job_post_id } = req.params
            const { error, result } = await selectionHelper.getGrade({ job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },


    async abstainJobSeeker(req, res) {
        try {
            const { job_seeker_id, job_post_id } = req.params
            const { error, result } = await selectionHelper.abstainJobSeeker({ job_seeker_id: job_seeker_id, job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async saveGrade(req, res) {
        try {
            const { job_post_id } = req.params
            const { error, result } = await selectionHelper.saveGrade({ job_post_id: job_post_id, body: req?.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async blastingSchedule(req, res) {
        try {
            const { job_post_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.blastingSchedule({ job_post_id: job_post_id, body: req.body, job_provider_id: providerId, sender_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },


    async saveLink(req, res) {
        try {
            const { job_post_id } = req.params
            const { error, result } = await selectionHelper.saveLink({ job_post_id: job_post_id, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getFormGrade(req, res) {
        try {
            const { job_seeker_id, job_post_id } = req.params
            const { error, result } = await selectionHelper.getGrade({ job_post_id: job_post_id, status: "active", job_seeker_id: job_seeker_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async saveGradeScore(req, res) {
        try {
            const { job_seeker_id, job_post_id } = req.params
            const { error, result } = await selectionHelper.saveGradeScore({ job_seeker_id: job_seeker_id, job_post_id: job_post_id, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getGradeScore(req, res) {
        try {
            const { job_seeker_id, job_post_id } = req.params
            const { error, result } = await selectionHelper.getGradeScore({ job_seeker_id: job_seeker_id, job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async finishSelection(req, res) {
        try {
            const { job_post_id } = req.params
            const { providerId } = req.decoded
            const bodyPost = req.body.data
            let jobSeekerId = []
            let messageValidateJobSeekerId = []
            for (let i = 0; i < bodyPost.length; i++) {
                const member = bodyPost[i].job_seeker_id;
                jobSeekerId.push(member);
            };

            // Melakukan pencarian untuk setiap email
            const promises = jobSeekerId.map((val) => {
                return employee.findOne({ where: { job_seeker_id: val, is_active: "active" } });
            });

            // Menunggu semua pencarian selesai
            const results = await Promise.all(promises);

            // Melakukan sesuatu dengan hasil pencarian
            for (let a = 0; a < results.length; a++) {
                const element = results[a];
                if (results[a]) {
                    const getUser = await users.findByPk(results[a].dataValues.job_seeker_id, {
                        attributes: ['name']
                    })
                    const error = `${getUser.name} masih terdaftar di job provider lain`
                    messageValidateJobSeekerId.push({ error })
                }
            }

            if (messageValidateJobSeekerId.length > 0) return res.status(400).json({ message: messageValidateJobSeekerId })

            const { error, result } = await selectionHelper.finishSelection({ job_post_id: job_post_id, job_provider_id: providerId, body: req.body })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async templateNonSelection(req, res) {
        try {
            const { error, result } = await selectionHelper.templateNonSelection()
            if (error) return res.status(400).json(result)
            res.setHeader('Content-Disposition', 'attachment; filename=template_non_selection.xlsx');
            res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.send(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async uploadFileNonSelection(req, res) {
        try {
            // console.log(req.files);
            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.uploadFileNonSelection({ files: req?.files, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async createQuestionNonSelection(req, res) {
        try {
            const { job_post_id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.createQuestionNonSelection({ job_post_id: job_post_id, job_provider_id: providerId, body: req?.body, user_id: userId, files: req.files })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async getListEmployeeNonSelection(req, res) {
        try {
            const { status_step } = req.query
            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.getListEmployeeNonSelection({ status_step: status_step, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async deleteListEmployeeNonSelection(req, res) {
        try {

            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.deleteListEmployeeNonSelection({ body: req.body, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    async reminderEmployeeNonSelection(req, res) {
        try {

            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.reminderEmployeeNonSelection({ body: req.body, job_provider_id: providerId, member_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    async nexStepNonSelection(req, res) {
        try {

            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.nexStepNonSelection({ body: req.body, job_provider_id: providerId, member_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    async finishStepNonSelection(req, res) {
        try {

            const { userId, providerId } = req.decoded
            const { error, result } = await selectionHelper.finishStepNonSelection({ body: req.body, job_provider_id: providerId, member_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },



}