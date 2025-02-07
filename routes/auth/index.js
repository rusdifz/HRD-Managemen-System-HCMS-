const router = require("express").Router();
const authController = require('../../controller/auth')
const { Multer } = require('../../middleware/multer')
const { VerifyTokenGuest } = require('../../middleware/verifytoken')


router.post('/login', authController.login)
router.post('/registration/:id?', authController.registration)
router.get('/registration/:id?', authController.getregistration)
router.get('/registration_master', authController.getMasterregistration)
router.post('/registrationprovider', authController.registrationProvider)
router.post('/talent/registration', authController.registrationTalent)
router.get('/userlogin', VerifyTokenGuest, authController.getUserLogin)

module.exports = router;