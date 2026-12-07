const AccessLog = require('../models/AccessLog');
const File = require('../models/File');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalFiles = File.countDocuments();
    const totalDownloads = AccessLog.countDocuments({ action: 'download', status: 'success' });
    const blockedAttempts = AccessLog.countDocuments({ status: 'failed' });
    
    // Get recent logs (Blockchain ledger view)
    const logs = await AccessLog.find().sort({ timestamp: -1 }).limit(20).populate('fileId');

    res.json({
      totalFiles,
      totalDownloads,
      blockedAttempts,
      logs
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
