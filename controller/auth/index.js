const { sequelize, job_seeker, job_provider, users, document_job_seeker, employee, master_job_levels, master_job_specialists } = require("../../models/index")
const authHelper = require('../../helper/auth')
const masterJobPostHelper = require('../../helper/master_data/job_post')
const Validator = require("fastest-validator");
const validates = new Validator();
module.exports = {

    async registration(req, res) {
        try {
            const { id } = req.params
            const schema = {
                fullname: "string",
                gender: "string",
                place_birth: "string",
                date_birth: "string",
                email: "email",
                linkedin: "string",
                handphone: "string",
                residential_address: "string",
                address_on_identity_card: "string",
                marital_status: "string",
                identity_number: "string",
                work_position: "string",
                // salary_exspectation: "string",
                password: "string",
                emergency_number: "string",
                emergency_name: "string",
                emergency_status: "string",
            }
            const checkValidate = validates.validate(req.body, schema)

            let msgvalidate = []
            let messageResponse
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }

            // check password 
            if (req?.body?.confirm_password !== req?.body?.password) return res.status(400).json({ message: 'password dan confirm_password tidak sama' })


            if (id) {
                // update data
                const { result, error } = await authHelper.updateRegis({ id: id, body: req.body, files: req.files })
                if (error) return res.status(400).json({ message: result })
                messageResponse = result
            } else {
                // check email duplicate
                const chekcEmail = await users.findOne({
                    where: { email: req?.body?.email }
                })

                if (chekcEmail) return res.status(400).json({ message: req?.body?.email + ' email sudah terdaftar' })
                // create new
                const { result, error } = await authHelper.saveRegis({ body: req.body, files: req.files })
                if (error) return res.status(400).json({ message: result })
                messageResponse = result
            }
            res.status(200).json(messageResponse)
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: error.message })
        }
    },

    async getregistration(req, res) {
        try {
            const { id } = req.params

            if (id) {
                // jika ada id makan tampilkan data berdasarkan id
                const { error, result } = await authHelper.registrationById({ idRegis: id })
                if (error) return res.status(400).json({ message: result })
                res.status(200).json({
                    message: 'success',
                    data: result
                })
            } else {
                // jika tidak ada id berarti user akan melakukan regis
                res.status(200).json({
                    message: 'success',
                    data: []
                })
            }

        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async login(req, res) {
        try {
            // const { role } = req.params
            const { result, error } = await authHelper.login({ body: req.body })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: 'error' })
        }
    },

    async registrationProvider(req, res) {
        try {
            const schema = {
                job_provide: {
                    type: "array",
                    items: {
                        type: "object",
                        props: {
                            provide_name: { type: "string" },
                            member: {
                                type: "array",
                                items: {
                                    type: "object",
                                    props: {
                                        username: { type: "string" },
                                        // email: { type: "email" },
                                        inbox: { type: "string" },
                                        remuneration: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                },
            };
            const checkValidate = validates.validate(req.body, schema)
            let msgvalidate = []
            if (checkValidate.length > 0) {
                for (let i = 0; i < checkValidate.length; i++) {
                    const validate = checkValidate[i]?.message;
                    msgvalidate.push({ validate })
                }
                return res.status(400).json({ message: 'error', error_validate: msgvalidate })
            }
            // check email duplicate
            // let chekcEmail
            let emailsToCheck = [];
            for (let i = 0; i < req.body.job_provide.length; i++) {
                const member = req.body.job_provide[i].member;
                member.forEach(val => {
                    emailsToCheck.push(val.email);
                });
            };
            // Melakukan pencarian untuk setiap email
            const promises = emailsToCheck.map((email) => {
                return users.findOne({ where: { email } });
            });

            // Menunggu semua pencarian selesai
            const results = await Promise.all(promises);

            // Melakukan sesuatu dengan hasil pencarian
            let messageValidateEmail = []
            results.forEach((result, index) => {
                if (result) {
                    const error = `${emailsToCheck[index]} sudah terdaftar`
                    messageValidateEmail.push({ error })
                }
            })
            if (messageValidateEmail.length > 0) return res.status(400).json({ message: messageValidateEmail })

            const { error, result } = await authHelper.registrationProvider({ body: req.body })
            if (error) return res.status(400).json({ message: result })
            res.status(200).json({
                message: 'success',
                data: result
            })
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },

    async getUserLogin(req, res) {
        try {
            if (!req.decoded) return res.status(400).json({ message: 'token in valid' })

            // get photo
            const getDetail = await users.findOne({
                where: {
                    id: req.decoded.userId
                },
                include: [
                    {
                        model: document_job_seeker, as: 'data_document',
                        attributes: ['curriculum_vitae', 'photo', 'ktp', 'kk', 'npwp', 'bpjs']
                    }
                ],
                attributes: ['name', 'email', 'photo'],
            })

            const getListEmployee = await employee.findOne({
                where: {
                    job_seeker_id: req.decoded.userId,
                    is_active: "active"
                },
                include: [
                    {
                        model: master_job_levels, as: 'job_level',
                        attributes: ['id', 'job_level_name']
                    },
                    {
                        model: master_job_specialists, as: 'job_specialist',
                        attributes: ['id', 'job_specialist_name']
                    },
                ]
            })


            let work_position = null
            if (getListEmployee) {
                const getProviderName = await job_provider.findByPk(getListEmployee?.job_provider_id, { attributes: ['name'] })
                if (getProviderName) {
                    work_position = getListEmployee?.job_specialist?.job_specialist_name ? `${getListEmployee?.job_specialist?.job_specialist_name}  di ${getProviderName?.name}` : null
                }
            }

            res.status(200).json({
                message: 'sucess',
                data: {
                    user_id: req.decoded.userId,
                    email: req.decoded.emailUser,
                    fullname: req.decoded.fullnameUser,
                    role_user: req.decoded.roleUser,
                    photo: getDetail?.photo || getDetail?.data_document?.[0]?.photo || null,
                    work_position: work_position
                }
            })
        } catch (error) {
            console.log(error);
            res.status(400).json({ message: 'error' })
        }
    },


    async getProfileProvider(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const { error, result } = await authHelper.getProfileProvider({ member_id: userId, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },


    async getProfileSeeker(req, res) {
        try {
            const { userId } = req.decoded
            const { error, result } = await authHelper.getProfileSeeker({ job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async updateProfileProvider(req, res) {
        try {
            const { userId, providerId } = req.decoded
            const schema = {
                name: "string",
                email: "string",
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
            const { error, result } = await authHelper.updateProfileProvider({ files: req?.files, body: req?.body, member_id: userId, job_provider_id: providerId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async updateProfileSeeker(req, res) {
        try {
            const { userId } = req.decoded

            const schema = {
                name: "string",
                email: "string",
                place_birth: "string",
                date_birth: "string",
                handphone: "string",
                residential_address: "string",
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

            const { error, result } = await authHelper.updateProfileSeeker({ files: req?.files, body: req?.body, job_seeker_id: userId })
            if (error) return res.status(400).json(result)
            res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async getMasterregistration(req, res) {
        try {
            const { result, error } = await masterJobPostHelper.getMasterData()
            if (error) {
                resolve({ error: true, result: result })
            }
            res.status(200).json({ message: 'success', data: result })
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },

    async registrationManualTalent(req, res) {
        try {

            const { result, error } = await authHelper.registrationManualTalent({ body: req?.body, files: req?.files, decoded: req?.decoded })
            if (error) return resolve({ error: true, result: result })

            return res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async registrationTalent(req, res) {
        try {

            const { result, error } = await authHelper.registrationTalent({ body: req?.body, files: req?.files, decoded: req?.decoded })
            if (error) return res.status(400).json(result)

            return res.status(200).json(result)

        } catch (error) {
            res.status(400).json({ message: error?.message })
        }
    },

    async registrationTalentDownloadTemplate(req, res) {
        try {
            const { error, result } = await authHelper.registrationTalentDownloadTemplate()
            if (error) return res.status(400).json(result)
            res.setHeader('Content-Disposition', 'attachment; filename=template_talent.xlsx');
            res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.send(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    },
    async registrationTalentUploadTemplate(req, res) {
        try {
            const { result, error } = await authHelper.registrationTalentUploadTemplate({ files: req?.files, decoded: req?.decoded })
            if (error) return res.status(400).json(result)

            return res.status(200).json(result)
        } catch (error) {
            res.status(400).json({ message: error.message })
        }
    }
}