const router = require("express").Router();
const employeeController = require('../../controller/employee')
const selectionController = require('../../controller/selection')
const payslipController = require('../../controller/payslip')


// api admin
router.get('/employeedetail/:employeeid', employeeController.adminGetDetailEmployee)
router.get('/detailanswer/:job_seeker_id/:job_post_id/:pretest_modul_detail_id', selectionController.AdminGetAnswerCandidateList)
router.get('/download_data', employeeController.downloadDataEmployeeZip)
router.post('/blast_payslip', payslipController.blastPayslip)
module.exports = router;