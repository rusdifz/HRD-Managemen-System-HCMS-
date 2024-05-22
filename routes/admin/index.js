const router = require("express").Router();
const employeeController = require('../../controller/employee')
const selectionController = require('../../controller/selection')


// api admin
router.get('/employeedetail/:employeeid', employeeController.adminGetDetailEmployee)
router.get('/detailanswer/:job_seeker_id/:job_post_id/:pretest_modul_detail_id', selectionController.AdminGetAnswerCandidateList)
module.exports = router;