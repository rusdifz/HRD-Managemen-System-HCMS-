const router = require("express").Router();
const testRoutes = require('../routes/test')
const cronJobRoutes = require('../routes/crobjob_payslip')
const cronJobPayslipRoutes = require('../routes/crobjob')
const authRoutes = require('../routes/auth')
const jobProviderRoutes = require('../routes/job_provider')
const jobSeekerRoutes = require('../routes/job_seeker')
const adminRoutes = require('../routes/admin')
const devRoutes = require('../routes/developer')
const mitraRoutes = require('../routes/mitra')

router.use('/test', testRoutes)
router.use('/cronjob', cronJobRoutes)
router.use('/cronjobpayslip', cronJobPayslipRoutes)
router.use('/auth', authRoutes)
router.use('/jobprovider', jobProviderRoutes)
router.use('/jobseeker', jobSeekerRoutes)
router.use('/admin', adminRoutes)
router.use('/mitra', mitraRoutes)
router.use('/developer', devRoutes)

module.exports = router;