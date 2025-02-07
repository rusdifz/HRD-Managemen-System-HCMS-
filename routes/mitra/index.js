const router = require("express").Router();
const { isMitra } = require('../../middleware/verifytoken')
const authController = require('../../controller/auth')

router.post('/talent/registration', isMitra, authController.registrationManualTalent)

module.exports = router;