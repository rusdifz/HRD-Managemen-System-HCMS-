const router = require("express").Router();
const { isMitra } = require('../../middleware/verifytoken')
const authController = require('../../controller/auth')
const talentController = require('../../controller/talent')
const dashboardCobtroller = require('../../controller/dasboard')


// talent
router.get('/talent', isMitra, talentController.talentGet)
router.get('/talent/detail/:talent_id', isMitra, talentController.talentDetail)
router.put('/talent/status/:talent_id', isMitra, talentController.talentUpdateStatus)
router.post('/talent/registration', isMitra, authController.registrationManualTalent)
router.get('/talent/registration/template_download', authController.registrationTalentDownloadTemplate)
router.get('/talent/registration/template_download', isMitra, authController.registrationTalentDownloadTemplate)

// dashboard
router.get('/dashboard', isMitra, dashboardCobtroller.getDashboardMitra)



module.exports = router;