const { sequelize, help_centers } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')
const Sequelize = require('sequelize');
const masterJobPostHelper = require('../master_data/job_post')
const currencyConvertHelper = require('../convert_currency')
const configEnv = process.env
const Op = Sequelize.Op;

class helpcenterHelper {

    static getHelpCenter(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const helpCenter = await help_centers.findAll({
                    attributes: ['id', 'category', 'content', 'file'],
                    order: [['id', 'asc']]
                })

                if (!helpCenter) return resolve({ error: true, result: { message: 'error get help center' } })


                resolve({ error: null, result: { message: 'success', data: helpCenter } })
            } catch (error) {
                reject(error)
            }
        })
    }

}

module.exports = helpcenterHelper