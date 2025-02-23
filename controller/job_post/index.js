const { sequelize, job_seeker, job_provider } = require("../../models/index")
const jobPostHelper = require('../../helper/job_post')
const masterJobPostHelper = require('../../helper/master_data/job_post')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {

    async getAllJob(req, res) {
        try {
            const { userId } = req.decoded

            const { errors, results } = await jobPostHelper.ChekedExpired()
            if (errors) return res.status(400).json({ message: results })
            const { error, result } = await jobPostHelper.getAllJob({ params: req.query })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },
    async getAllJobFromWebProfile(req, res) {
        try {
            const { errors, results } = await jobPostHelper.ChekedExpired()
            if (errors) return res.status(400).json({ message: results })
            const { error, result } = await jobPostHelper.getAllJobFromWebProfile({ params: req.query })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getSaveJob(req, res) {
        try {
            const { id } = req.params
            const { userId, providerId } = req.decoded


            if (id) {
                // jika ada id makan ambil data 
                const { error, result } = await jobPostHelper.getSaveJob({ job_post_id: id, job_provider_id: providerId })
                if (error) return res.status(400).json({ message: result })
                res.status(200).json(result)
            } else {
                // jika tidak ada id maka return data kosong
                const { result, error } = await masterJobPostHelper.getMasterData()
                if (error) {
                    resolve({ error: true, result: result })
                }
                res.status(200).json({ message: 'success', data: null, master_data: result })
            }
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async saveJobPost(req, res) {
        try {
            const { id } = req.params
            const { userId, providerId } = req.decoded
            let messageResponse
            if (!id) {
                // jika id kosong maka makan created
                const { error, result } = await jobPostHelper.saveJobPost({ body: req.body, job_provider_id: providerId })
                if (error) return res.status(400).json({ message: result })
                messageResponse = result
            } else {
                // jika id ada maka udpate
                console.log('update');
                const { error, result } = await jobPostHelper.updateJopPost({ body: req.body, job_post_id: id, job_provider_id: providerId, status_approve: 'Draft' })
                if (error) return res.status(400).json({ message: result })
                messageResponse = result
            }
            res.status(200).json(messageResponse)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async jobPosting(req, res) {
        try {
            const { id } = req.params
            const { providerId } = req.decoded
            // const schema = {
            //     start_post: "date",
            //     closed_post: "date",
            // }
            // const checkValidate = validates.validate(req.body, schema)
            // let msgvalidate = []
            // // if (checkValidate.length > 0) {
            // //     for (let i = 0; i < checkValidate.length; i++) {
            // //         const validate = checkValidate[i]?.message;
            // //         msgvalidate.push({ validate })
            // //     }
            // //     return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            // // }
            const { error, result } = await jobPostHelper.postingJob({ body: req.body, job_post_id: id, job_provider_id: providerId })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async deleteJobPost(req, res) {
        try {
            const { id } = req.params
            const { userId, providerId } = req.decoded
            const { error, result } = await jobPostHelper.deleteJobPost({ job_post_id: id, job_provider_id: providerId })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async jobApply(req, res) {
        try {
            const { job_post_id } = req.params
            const { userId, fullnameUser } = req.decoded
            const { error, result } = await jobPostHelper.jobApply({ job_post_id: job_post_id, job_seeker_id: userId, user_name: fullnameUser })
            if (error) return res.status(200).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async listJobPosting(req, res) {
        try {
            const { job_post_id } = req.params
            const { providerId } = req.decoded
            // console.log(job_post_id, "fadhk");
            let msgResponse
            if (job_post_id) {

                const { error, result } = await jobPostHelper.detailById({ job_post_id: job_post_id, job_provider_id: providerId })
                if (error) return res.status(400).json(result)
                msgResponse = result

            } else {

                const { error, result } = await jobPostHelper.getAllJobPost({ body: req.body, providerId: providerId })
                if (error) return res.status(400).json(result)
                msgResponse = result

            }

            res.status(200).json(msgResponse)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async sharejob(req, res) {
        try {
            const { job_post_id } = req.params
            const { error, result } = await jobPostHelper.sharejob({ job_post_id: job_post_id })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async updateJobPost(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { id } = req.params
            const { error, result } = await jobPostHelper.updateJopPost({ body: req.body, job_post_id: id, job_provider_id: providerId, status_approve: 'Pending' })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async listCategoryJob(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { category } = req.params
            const { error, result } = await jobPostHelper.listCategoryJob({ job_provider_id: providerId, category: category })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async unactiveJobPost(req, res) {
        try {
            const { id } = req.params
            const { providerId } = req.decoded

            const { error, result } = await jobPostHelper.unactiveJobPost({ job_post_id: id, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async getJobAvail(req, res) {
        try {
            const { error, result } = await jobPostHelper.getJobAvail({ decoded: req?.decoded })
            if (error) return res.status(400).json(result)
            return res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    }

}


