const { sequelize, job_locations, job_specialists, job_levels, experiences, education, benefits, master_category } = require("../../models/index")
const { nanoid } = require('nanoid');
const moment = require('moment')

class masterDataFreeTestHelper {
    static getMasterCategor(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const getCategory = await master_category.findAll({
                    where: {
                        type: 'pretest'
                    },
                    order: [['createdAt', 'asc']],
                    attributes: ['id', 'category_name']
                })

                if (!getCategory) {
                    return resolve({ errors: true, results: { message: 'master category kosong' } })
                }
                resolve({ errors: null, results: getCategory })
            } catch (error) {
                reject(error)
            }
        })
    }
    static getMasterTypTest() {
        return new Promise(async (resolve, reject) => {
            try {
                const masterData = [
                    {
                        value: "Modul Live Recording",
                        label: "Modul Live Recording",
                    },
                    {
                        value: "Modul Gambar",
                        label: "Modul Gambar",
                    },
                    {
                        value: "Modul Essay",
                        label: "Modul Essay",
                    },
                    {
                        value: "Modul Pilih Ganda",
                        label: "Modul Pilih Ganda",
                    },
                    {
                        value: "Modul Upload Document",
                        label: "Modul Upload Document",
                    },
                ]
                resolve({ error: null, result: masterData })
            } catch (error) {
                reject(error)
            }
        })
    }
    static getMasterDuration() {
        return new Promise(async (resolve, reject) => {
            try {
                const masterDuration = [
                    {
                        value: "15",
                        label: "15 Menit",
                    },
                    {
                        value: "30",
                        label: "30 Menit",
                    },
                    {
                        value: "45",
                        label: "45 Menit",
                    },
                    {
                        value: "60",
                        label: "60 Menit",
                    },
                    {
                        value: "75",
                        label: "75 Menit",
                    },
                    {
                        value: "90",
                        label: "90 Menit",
                    },
                    {
                        value: "105",
                        label: "105 Menit",
                    },
                    {
                        value: "120",
                        label: "120 Menit",
                    },
                ]
                resolve({ errorss: null, resultss: masterDuration })
            } catch (error) {
                reject(error)
            }
        })
    }
}
module.exports = masterDataFreeTestHelper