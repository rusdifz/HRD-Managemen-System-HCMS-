require('dotenv').config()
const jwt = require('jsonwebtoken');
const secretToken = process.env.SECRET

const VerifyTokenGuest = (req, res, next) => {
    // ambil request header
    const headRequest = req.headers.authorization;

    // memisahkan string token dari bearer
    const token = headRequest && headRequest.split(' ')[1];
    // kondisi jika token kosong
    if (token === null) return res.sendStatus(401);

    // memverifikasi token
    jwt.verify(token, secretToken, (err, decoded) => {
        if (err) return res.sendStatus(403);
        req.decoded = decoded
        next()
    })
}

const VerifyToken = (requiredRole) => (req, res, next) => {

    // ambil request header
    const headRequest = req.headers.authorization;

    // memisahkan string token dari bearer
    const token = headRequest && headRequest.split(' ')[1];

    // kondisi jika token kosong
    if (token === null) return res.sendStatus(401);

    // memverifikasi token
    jwt.verify(token, secretToken, (err, decoded) => {
        if (err) return res.sendStatus(403);

        // Periksa role pengguna
        if (decoded.roleUser !== requiredRole) {
            return res.sendStatus(403); // Tidak memiliki akses
        }
        req.decoded = decoded
        next()
    })
}

// Middleware untuk role "jobseeker"
const isJobSeeker = VerifyToken('jobseeker');

// Middleware untuk role "jobprovider"
const isJobProvider = VerifyToken('jobprovider');

// Middleware untuk role "mitra"
const isMitra = VerifyToken('mitra');

module.exports = {
    VerifyToken,
    isJobSeeker,
    isJobProvider,
    VerifyTokenGuest,
    isMitra
};