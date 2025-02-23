const router = require("express").Router();
const { isJobSeeker, isJobProvider } = require('../../middleware/verifytoken')
const jobPostController = require('../../controller/job_post')
const freeTestController = require('../../controller/free_test')
const selectionController = require('../../controller/selection')
const employeeController = require('../../controller/employee')
const remunerasiController = require('../../controller/remunerasi')
const inboxController = require('../../controller/inbox')
const authController = require('../../controller/auth')
const notificationController = require('../../controller/notification')
const helpcenterController = require('../../controller/help_center')
const dashboardController = require('../../controller/dasboard')
const payslipController = require('../../controller/payslip')
const masterController = require('../../controller/master')
const talentController = require('../../controller/talent')



// job posting
router.get('/job/:id?', isJobProvider, jobPostController.getSaveJob)
router.post('/job/:id?', isJobProvider, jobPostController.saveJobPost)
router.put('/job/:id?', isJobProvider, jobPostController.updateJobPost)
router.put('/unactive_job/:id?', isJobProvider, jobPostController.unactiveJobPost)
router.delete('/job/:id?', isJobProvider, jobPostController.deleteJobPost)
router.post('/job/posting/:id?', isJobProvider, jobPostController.jobPosting)
router.post('/listjob/:job_post_id?', isJobProvider, jobPostController.listJobPosting)
router.get('/sharejob/:job_post_id?', jobPostController.sharejob)
router.get('/category_job/:category', isJobProvider, jobPostController.listCategoryJob)


// ============== new flow pretest ================
router.post('/modul/:pretest_modul_id?', isJobProvider, freeTestController.createModul)
router.get('/modul/:job_post_id', isJobProvider, freeTestController.getModul)
router.put('/modul/:pretest_modul_id?', isJobProvider, freeTestController.deleteModul)
router.post('/pretest/:pretest_modul_id?', isJobProvider, freeTestController.postFreeTest)
router.get('/detailmodul/:pretest_modul_id?', isJobProvider, freeTestController.getModulDetail)
router.put('/pretest/:pretest_modul_detail_id', isJobProvider, freeTestController.updateModulDetail)
router.get('/pretest/:pretest_modul_detail_id?', isJobProvider, freeTestController.getFreeTest)
router.put('/detailmodul/:pretest_modul_detail_id?', isJobProvider, freeTestController.deleteModulDetail)
router.post('/pickmodul/:job_post_id?', isJobProvider, freeTestController.pickModul)
router.post('/pickmoduldetail/:job_post_id?', isJobProvider, freeTestController.pickModulDetail)


// =============== selection ========================
router.post('/selection', isJobProvider, selectionController.candidateList)
router.get('/selection/user_detail/:job_seeker_id', isJobProvider, selectionController.getDetailJobSeeker)
router.post('/selection/choicecandidate', isJobProvider, selectionController.choiceCandidate)
router.get('/detailanswer/:job_seeker_id/:job_post_id/:pretest_modul_detail_id', isJobProvider, selectionController.getAnswerCandidateList)
router.get('/selection/file_answer/:apply_job_answer_id', isJobProvider, selectionController.downloadFileAnswe)
router.put('/scoringanswer/:pretest_modul_detail_id', isJobProvider, selectionController.inputScoring)
router.post('/finishscoringanswer/:pretest_modul_detail_id', isJobProvider, selectionController.FinishInputScoring)
router.get('/selection/scheduling/:job_post_id/:month/:year', isJobProvider, selectionController.scheduling)
router.post('/selection/scheduling', isJobProvider, selectionController.saveSchedule)
router.post('/selection/savelink/:job_post_id', isJobProvider, selectionController.saveLink)
router.get('/selection/grade/:job_seeker_id/:job_post_id', isJobProvider, selectionController.getFormGrade)
router.put('/selection/abstain/:job_seeker_id/:job_post_id', isJobProvider, selectionController.abstainJobSeeker)
router.post('/selection/grade/:job_seeker_id/:job_post_id', isJobProvider, selectionController.saveGradeScore)
router.get('/selection/gradedetail/:job_seeker_id/:job_post_id', isJobProvider, selectionController.getGradeScore)
router.post('/selection/finish/:job_post_id', isJobProvider, selectionController.finishSelection)



// ==============grade ======================
router.get('/grade/:job_post_id', isJobProvider, selectionController.getGrade)
router.post('/grade/:job_post_id', isJobProvider, selectionController.saveGrade)


// blasting
router.post('/blastinschedule/:job_post_id', isJobProvider, selectionController.blastingSchedule)


// employeee
router.get('/employee/:paginate', isJobProvider, employeeController.getListEmploye)
router.get('/employeedetail/:employeeid', isJobProvider, employeeController.getDetailEmployee)
router.get('/download/employee', isJobProvider, employeeController.downloadEmployee)
router.get('/compress/employee', isJobProvider, employeeController.compressEmployee)
router.get('/pdf/employee/:employee_id', isJobProvider, employeeController.downloadDocumentById)



// //======================= remunerasi
router.get('/remuneration/employee', isJobProvider, remunerasiController.getListEmployee)
router.post('/remuneration/pick_employee/:batch_remuneration_id?', isJobProvider, remunerasiController.pickEmployee)
router.get('/remuneration/:batch_remuneration_id?', isJobProvider, remunerasiController.detailRemuneration)
router.delete('/remuneration/:batch_remuneration_id?', isJobProvider, remunerasiController.deleteRemuneration)
router.get('/remuneration/detail/:remunerasi_detail_id', isJobProvider, remunerasiController.detailListRemuneration)
router.delete('/remuneration/employee/:remunerasi_detail_id', isJobProvider, remunerasiController.deleteListRemuneration)
router.put('/remuneration/employee/:remunerasi_detail_id', isJobProvider, remunerasiController.updateListRemuneration)
router.put('/remuneration/request_type/:remunerasi_detail_id', isJobProvider, remunerasiController.updateRequestTypeRemuneration)
router.post('/remuneration/attachment/:batch_remuneration_id', isJobProvider, remunerasiController.saveAttachmentRemuneration)
router.get('/remuneration/attachment/:batch_remuneration_id', isJobProvider, remunerasiController.getAttachmentRemuneration)
router.post('/remuneration/attachment/:batch_remuneration_id', isJobProvider, remunerasiController.saveAttachmentRemuneration)
router.delete('/remuneration/attachment/:attachment_id', isJobProvider, remunerasiController.deleteAttachmentRemuneration)
router.get('/remuneration_status/', isJobProvider, remunerasiController.getRemunerationByStatus)
router.post('/remuneration/request/:batch_remuneration_id', isJobProvider, remunerasiController.requestApprovalRemuneration)
router.post('/remuneration/recreate/:batch_remuneration_id', isJobProvider, remunerasiController.reCreatedRemuneration)
router.post('/simulation/:batch_remuneration_id', isJobProvider, remunerasiController.sumulationRemuneration)
router.get('/downloadsimulation/:batch_remuneration_id', isJobProvider, remunerasiController.downloadSumulationRemuneration)

// inbox
// ======================= inbox ===============================
router.post('/inboxcreate', isJobProvider, inboxController.createMessageProvider)
router.get('/inbox', isJobProvider, inboxController.getParentMessageProvider)
router.post('/inbox/:room_message_id', isJobProvider, inboxController.replyMessageProvider)
router.get('/detail_inbox/:room_message_id', isJobProvider, inboxController.getDetailMessageProvider)
router.get('/inbox/listemployee', isJobProvider, inboxController.listEmployee)
router.get('/inbox/download_file/:detail_message_id', isJobProvider, inboxController.downloadFileInbox)



// non selection
router.get('/nonselection/template_download', isJobProvider, selectionController.templateNonSelection)
router.post('/nonselection/template_upload', isJobProvider, selectionController.uploadFileNonSelection)
router.post('/nonselection/create_question/:job_post_id', isJobProvider, selectionController.createQuestionNonSelection)
router.get('/nonselection/employee_list', isJobProvider, selectionController.getListEmployeeNonSelection)
router.post('/nonselection/employee_list', isJobProvider, selectionController.deleteListEmployeeNonSelection)
router.post('/nonselection/reminder', isJobProvider, selectionController.reminderEmployeeNonSelection)
router.post('/nonselection/nextstep', isJobProvider, selectionController.nexStepNonSelection)
router.post('/nonselection/finishstep', isJobProvider, selectionController.finishStepNonSelection)


// profile
router.get('/profile', isJobProvider, authController.getProfileProvider)
router.put('/profile', isJobProvider, authController.updateProfileProvider)

// notification
router.post('/notification', isJobProvider, notificationController.blashNotification)
router.get('/notification', isJobProvider, notificationController.listNotification)
router.get('/notification/employee_list', isJobProvider, notificationController.employeeListNotification)
router.put('/notification/:notification_id', isJobProvider, notificationController.readNotification)

// help center
router.get('/help_center', isJobProvider, helpcenterController.getHelpCenter)

// dashboard
router.get('/dashboard', isJobProvider, dashboardController.getDashboardProvider)

// payslip
router.get('/payslip', isJobProvider, payslipController.payslipFromJobProvider)


// master
router.get('/master/employee', isJobProvider, masterController.masterEmployee)


// talent mitra
router.get('/talent/mitra', isJobProvider, talentController.getTalentFromJobProvider)
router.get('/talent/mitra/:user_id', isJobProvider, talentController.getTalentDetailFromJobProvider)
router.post('/talent/invite', isJobProvider, talentController.inviteTalentFromJobProvider)

// list job avail
router.get('/job_post', isJobProvider, jobPostController.getJobAvail)





module.exports = router;