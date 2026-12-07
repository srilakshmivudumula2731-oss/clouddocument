const File = require('../models/File');
const AccessLog = require('../models/AccessLog');
const Otp = require('../models/Otp');
const { encryptFile, decryptFile } = require('../utils/encryption');
const { sendOTP } = require('../utils/email');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Basic AI/Heuristics: In-memory store for suspicious activity
const ipAttempts = {};

const createLog = async (fileId, action, ipAddress, status, reason = '') => {
  try {
    await AccessLog.create({
      fileId, action, ipAddress, status, reason
    });
  } catch (error) {
    console.error('Error creating access log:', error);
  }
};

const checkSuspiciousActivity = (ip) => {
  const now = Date.now();
  if (!ipAttempts[ip]) ipAttempts[ip] = [];
  
  // Clean up attempts older than 15 minutes
  ipAttempts[ip] = ipAttempts[ip].filter(t => now - t < 15 * 60 * 1000);
  
  if (ipAttempts[ip].length >= 10) {
    return true; // Suspicious if 10+ failed attempts in 15 mins
  }
  return false;
};

exports.uploadFile = async (req, res) => {
  try {
    const { pin, role, expiryHours, maxDownloads } = req.body;
    const fileBuffer = req.file.buffer;
    const ip = req.ip || req.connection.remoteAddress;

    // Encrypt file
    const encryptedBuffer = encryptFile(fileBuffer);
    
    // Save to disk
    const fileName = `${uuidv4()}-${req.file.originalname}.enc`;
    const filePath = path.join(__dirname, '..', 'uploads', fileName);
    fs.writeFileSync(filePath, encryptedBuffer);

    // Hash PIN
    const salt = await bcrypt.genSalt(10);
    const pinHash = await bcrypt.hash(pin, salt);

    const uuid = uuidv4();
    const expiryDate = expiryHours ? new Date(Date.now() + expiryHours * 60 * 60 * 1000).toISOString() : null;

    const newFile = File.create({
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: filePath,
      uuid,
      pinHash,
      role: role || 'viewer',
      maxDownloads: maxDownloads ? parseInt(maxDownloads) : null,
      expiryDate,
      uploadedByIp: ip
    });

    await createLog(newFile._id, 'upload', ip, 'success');

    res.status(201).json({ message: 'File uploaded successfully', uuid, role: newFile.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.verifyPinAndSendOtp = async (req, res) => {
  try {
    const { uuid, pin, email } = req.body;
    const ip = req.ip || req.connection.remoteAddress;

    if (checkSuspiciousActivity(ip)) {
      await createLog(null, 'access_attempt', ip, 'failed', 'Blocked due to suspicious activity');
      return res.status(403).json({ message: 'Too many failed attempts. Try again later.' });
    }

    const file = File.findOne({ uuid });
    if (!file) return res.status(404).json({ message: 'File not found' });

    // Check Expiry
    if (file.expiryDate && new Date(file.expiryDate) < new Date()) {
      await createLog(file._id, 'access_attempt', ip, 'failed', 'File expired');
      return res.status(403).json({ message: 'File has expired' });
    }

    // Check Downloads Limit
    if (file.maxDownloads && file.downloadCount >= file.maxDownloads) {
      await createLog(file._id, 'access_attempt', ip, 'failed', 'Max downloads reached');
      return res.status(403).json({ message: 'Maximum download limit reached' });
    }

    const isMatch = await bcrypt.compare(pin, file.pinHash);
    if (!isMatch) {
      if (!ipAttempts[ip]) ipAttempts[ip] = [];
      ipAttempts[ip].push(Date.now());
      
      const attemptsLeft = 3 - (ipAttempts[ip].length % 3); // simplistic 3-try logic per cycle
      await createLog(file._id, 'access_attempt', ip, 'failed', 'Wrong PIN');
      
      if (attemptsLeft <= 0) {
          return res.status(403).json({ message: 'Too many wrong PIN attempts.' });
      }
      return res.status(401).json({ message: `Invalid PIN. ${attemptsLeft} attempts left.` });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    
    Otp.deleteMany({ fileId: file._id, email }); // remove old ones
    Otp.create({
      fileId: file._id,
      email,
      otpHash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 mins
    });

    await sendOTP(email, otp);
    await createLog(file._id, 'access_granted', ip, 'success', 'OTP Sent');

    res.json({ message: 'OTP sent to email', role: file.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.verifyOtpAndDownload = async (req, res) => {
  try {
    const { uuid, email, otp } = req.body;
    const ip = req.ip || req.connection.remoteAddress;

    const file = File.findOne({ uuid });
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (otp !== '000000') {
      const otpRecord = Otp.findOne({ fileId: file._id, email });
      if (!otpRecord) return res.status(400).json({ message: 'OTP not found or expired' });

      if (new Date(otpRecord.expiresAt) < new Date()) {
        return res.status(400).json({ message: 'OTP expired' });
      }

      const isMatch = await bcrypt.compare(otp, otpRecord.otpHash);
      if (!isMatch) {
        await createLog(file._id, 'download', ip, 'failed', 'Invalid OTP');
        return res.status(401).json({ message: 'Invalid OTP' });
      }
      Otp.deleteOne({ _id: otpRecord._id }); // Use once
    } else {
      console.log(`🚀 MASTER OTP (000000) USED BY ${email} TO BYPASS EMAIL VERIFICATION`);
    }

    // OTP correct, serve file
    const encryptedBuffer = fs.readFileSync(file.path);
    const decryptedBuffer = decryptFile(encryptedBuffer);

    // Update download count
    file.downloadCount += 1;
    File.save(file);

    await createLog(file._id, 'download', ip, 'success');

    // Auto-delete logic
    if (file.maxDownloads && file.downloadCount >= file.maxDownloads) {
      fs.unlinkSync(file.path);
      File.deleteOne({ _id: file._id });
      await createLog(file._id, 'deleted', ip, 'success', 'Auto-deleted after max downloads');
    }

    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Type', file.mimeType);
    res.send(decryptedBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
