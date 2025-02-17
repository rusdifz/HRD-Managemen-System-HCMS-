const router = require("express").Router();
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')


module.exports = router;