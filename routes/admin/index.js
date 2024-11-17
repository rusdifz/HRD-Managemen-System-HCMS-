const router = require("express").Router();
const employeeController = require('../../controller/employee')
const selectionController = require('../../controller/selection')
const payslipController = require('../../controller/payslip')
const jobPostController = require('../../controller/job_post')


// api admin
router.get('/employeedetail/:employeeid', employeeController.adminGetDetailEmployee)
router.get('/detailanswer/:job_seeker_id/:job_post_id/:pretest_modul_detail_id', selectionController.AdminGetAnswerCandidateList)
router.get('/download_data', employeeController.downloadDataEmployeeZip)
router.post('/blast_payslip', payslipController.blastPayslip)
router.get('/job_post', jobPostController.getAllJobFromWebProfile)
module.exports = router;