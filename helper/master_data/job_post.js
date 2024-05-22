const { sequelize, master_job_locations, master_job_specialists, master_job_levels, master_experiences, master_education, master_benefits } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')

class masterJobPostHelper {
    static getMasterData(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getMasterLocationJob = await master_job_locations.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'job_location_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterLocationJob) {
                    return resolve({ result: 'master location job masih kosong', error: true })
                }
                const getMasterJobSpeacialist = await master_job_specialists.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'job_specialist_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterJobSpeacialist) {
                    return resolve({ result: 'master job specialist masih kosong', error: true })
                }
                const getMasterJobLevel = await master_job_levels.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'job_level_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterJobSpeacialist) {
                    return resolve({ result: 'master job level masih kosong', error: true })
                }
                const getMasterExperience = await master_experiences.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'experience_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterExperience) {
                    return resolve({ result: 'master experience masih kosong', error: true })
                }
                const getMasterEducation = await master_education.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'education_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterEducation) {
                    return resolve({ result: 'master edication masih kosong', error: true })
                }
                const getMasterBenefit = await master_benefits.findAll({
                    where: {
                        status: "Active"
                    },
                    attributes: ['id', 'benefit_name'],
                    order: [['id', 'asc']]
                })
                if (!getMasterBenefit) {
                    return resolve({ result: 'master benefit masih kosong', error: true })
                }

                const masterData = {
                    master_job_level: getMasterJobLevel,
                    master_experience: getMasterExperience,
                    master_job_specialist: getMasterJobSpeacialist,
                    master_education: getMasterEducation,
                    master_job_location: getMasterLocationJob,
                    master_benefit: getMasterBenefit,
                }
                resolve({ result: masterData, error: null })
            } catch (error) {
                console.log(error);
                reject(error)
            }
        })
    }
}
module.exports = masterJobPostHelper