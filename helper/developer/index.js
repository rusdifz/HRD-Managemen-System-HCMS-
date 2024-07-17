const { sequelize, employee, users, document_job_seeker, job_provider, experience_job_seeker, job_seeker, education_job_seeker, certificate_job_seeker, master_job_levels, master_job_specialists, apply_job_score, pretest_modul_detail, master_category, document_tracking, remuneration_detail } = require("../../models/index")
const sha256 = require('sha256')
class develperHelper {

    static resetPassword(data) {
        return new Promise(async (resolve, reject) => {
            try {

                const checkUser = await users.findOne({
                    where: {
                        email: data?.body?.email,
                    }
                })
                if (!checkUser) return resolve({ error: true, result: { message: 'email salah' } })

                const paylaodSend = {
                    password: sha256('123123')
                }

                await checkUser.update(paylaodSend)
                return resolve({ error: null, result: { message: 'success' } })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = develperHelper
