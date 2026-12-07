const express = require('express');
const router = express.Router();
const multer = require('multer');
const fileController = require('../controllers/fileController');

// Multer in-memory storage to encrypt before saving
const storage = multer.memoryStorage();
const upload = multer({ storage: storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB limit

router.post('/upload', upload.single('file'), fileController.uploadFile);
router.post('/verify-pin', fileController.verifyPinAndSendOtp);
router.post('/verify-otp', fileController.verifyOtpAndDownload);

module.exports = router;
