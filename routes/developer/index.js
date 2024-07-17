const router = require("express").Router();
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')
const devController = require('../../controller/developer')


router.post('/resetpassword', devController.resetPassword)


module.exports = router;