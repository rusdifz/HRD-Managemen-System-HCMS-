const router = require("express").Router();
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')
const jobPostController = require('../../controller/job_post')
const questionController = require('../../controller/answare_question')
const scheduleController = require('../../controller/schedule')
const inboxController = require('../../controller/inbox')
const contractController = require('../../controller/contract')
const authController = require('../../controller/auth')
const notificationController = require('../../controller/notification')
const helpcenterController = require('../../controller/help_center')
const dashboardController = require('../../controller/dasboard')
const employeeController = require('../../controller/employee')
const payslipController = require('../../controller/payslip')


// apply job
router.get('/job', isJobSeeker, jobPostController.getAllJob)
router.post('/apply/:job_post_id?', isJobSeeker, jobPostController.jobApply)

// answer question
router.get('/getpretest', isJobSeeker, questionController.getPreTest)
router.get('/previewquestion/:job_post_id?/:pretest_modul_detail_id', isJobSeeker, questionController.getPreviewQuestion)
router.get('/getquestion/:paginate/:job_post_id?/:pretest_modul_detail_id', isJobSeeker, questionController.getQuestion)
router.post('/answer/:pretest_modul_detail_id', isJobSeeker, questionController.postAnswer)
router.post('/answerfinish/:job_post_id/:pretest_modul_detail_id', isJobSeeker, questionController.finishAnswer)

// ========================= schedule ====================
router.get('/schedule/:month/:year/:job_post_id?', isJobSeeker, scheduleController.getSchedule)
router.get('/scheduletime/:apply_job_schedule', isJobSeeker, scheduleController.getScheduleTime)
router.post('/schedule', isJobSeeker, scheduleController.pickSchedule)


// ======================= inbox ===============================
router.get('/inbox', isJobSeeker, inboxController.getParentMessage)
router.post('/inbox/:room_message_id', isJobSeeker, inboxController.replyMessage)
router.get('/detail_inbox/:room_message_id', isJobSeeker, inboxController.getDetailMessage)
router.get('/inbox/download_file/:detail_message_id', isJobSeeker, inboxController.downloadFileInbox)


// contract
router.get('/contract', isJobSeeker, contractController.trackingCotract)
router.post('/contract', isJobSeeker, contractController.uploadContract)
router.post('/downloadcontract', isJobSeeker, contractController.downloadTrackingCotract)
// router.get('/downloadcontract', contractController.downloadTrackingCotract)

// profile
router.get('/profile', isJobSeeker, authController.getProfileSeeker)
router.put('/profile', isJobSeeker, authController.updateProfileSeeker)


//notification
router.get('/notification', isJobSeeker, notificationController.listNotificationSeeker)
router.put('/notification/:notification_id', isJobSeeker, notificationController.readNotificationSeeker)

// help center
router.get('/help_center', isJobSeeker, helpcenterController.getHelpCenter)

// dashboard
router.get('/dashboard', isJobSeeker, dashboardController.getDashboardSeeker)


// file attachement
router.get('/file_attachment', isJobSeeker, employeeController.getEmployeeFile)
router.put('/file_attachment/:type_attachment', isJobSeeker, employeeController.reUploadEmployeeFile)
router.get('/file_attachment_download/:type_attachment', isJobSeeker, employeeController.downloadEmployeeFile)

// biodata
router.get('/biodata', isJobSeeker, employeeController.getEmployeeBiodata)
router.put('/biodata', isJobSeeker, employeeController.updateEmployeeBiodata)


// payslip
router.get('/payslip', isJobSeeker, payslipController.payslipFromSeeker)
router.get('/public/payslip/:payslip_id', payslipController.publicPayslipFromSeeker)

// pretest admin
router.get('/pretest_admin', isJobSeeker, questionController.getPretestAdmin)
router.get('/pretest_admin/preview/:pretest_modul_detail_id', isJobSeeker, questionController.getPretestPreviewAdmin)
router.get('/pretest_admin/question', isJobSeeker, questionController.getPretestQuestionAdmin)
router.post('/pretest_admin/answer', isJobSeeker, questionController.answerPretestQuestionAdmin)
router.post('/pretest_admin/finish', isJobSeeker, questionController.finishPretestQuestionAdmin)


module.exports = router;