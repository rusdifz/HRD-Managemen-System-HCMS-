const router = require("express").Router();
const { isMitra } = require('../../middleware/verifytoken')
const authController = require('../../controller/auth')

router.post('/talent/registration', isMitra, authController.registrationManualTalent)
router.get('/talent/registration/template_download', authController.registrationTalentDownloadTemplate)
// router.get('/talent/registration/template_download', isMitra, authController.registrationTalentDownloadTemplate)
router.post('/talent/registration/template_upload', isMitra, authController.registrationTalentUploadTemplate)

module.exports = router;