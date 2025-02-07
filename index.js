const express = require('express')
const app = express()
app.use(express.json())
const route = require('./routes')
const multer = require('multer');
const path = require('path')
require('dotenv').config()
const configEnv = process.env
const moment = require('moment')
const cron = require('node-cron')
const momentTimezone = require('moment-timezone');

// Set zona waktu default menjadi Asia/Jakarta
momentTimezone.tz.setDefault('Asia/Jakarta');





// async function startApp() {
//     console.log('uhuy jalan');
// }

// // Memulai aplikasi
// startApp().catch(error => {
//     console.error('Terjadi kesalahan saat memulai aplikasi:', error);
// });


app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content-Type, Accept, Authorization, x-access-token,screet_key"
    );
    if (req.method === 'OPTIONS') {
        res.header('Access-Control-Allow-Methods', 'PUT, POST, PATCH, DELETE, GET');
        return res.status(200).json({});
    }
    next();
});
const fileStorage = multer.diskStorage({
    destination: (req, res, cb) => {
        cb(null, 'public/upload');
    },
    filename: (req, file, cb) => {
        cb(null, new Date().getTime() + file.originalname.replace(/\s/g, ""))
    }
})

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg' || file.mimetype === 'application/pdf' || file.mimetype === 'audio/mpeg' ||
        file.mimetype === 'video/mp4' || file.mimetype === 'application/vnd.ms-excel') {
        cb(null, true)
    } else {
        cb(null, false)
    }
}
app.use(
    multer({
        storage: fileStorage,
        // fileFilter: fileFilter,
        // limits: {
        //     fileSize: 5 * 1024 * 1024, // 5MB limit in bytes
        // },
    }).fields([
        { name: 'curriculum_vitae', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'photo', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'ktp', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'kk', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'npwp', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'bpjs', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_answer', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_attachment', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_message', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        // { name: 'file_non_selection', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_non_selection', maxCount: 1 },
        { name: 'file_profile', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_contract', maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: 'file_talent_upload', maxCount: 1, maxSize: 5 * 1024 * 1024 },
    ])
);
app.use('/public/payslip/', express.static(path.join(__dirname, '/public/payslip/')))
app.use('/public/upload/', express.static(path.join(__dirname, '/public/upload/')))
app.use('/public/zip/', express.static(path.join(__dirname, '/public/zip/')))
app.use('/public/simulation_remuneration/', express.static(path.join(__dirname, '/public/simulation_remuneration/')))
app.use(express.urlencoded({ extended: true }));
app.use(express.json())
app.use('/', route)
app.listen(configEnv.port || 3000, () => {
    console.log(`Example app listening on port ${configEnv.port || 3000}`)
})