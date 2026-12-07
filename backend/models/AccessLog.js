const db = require('../utils/db');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

class AccessLog {
  static async create(logData) {
    const lastLog = db.data.logs[db.data.logs.length - 1];
    const previousHash = lastLog ? lastLog.hash : '0000000000000000000000000000000000000000000000000000000000000000';
    
    const timestamp = new Date().toISOString();
    
    const logString = `${logData.fileId}${logData.action}${logData.ipAddress}${logData.status}${new Date(timestamp).getTime()}${previousHash}`;
    const hash = crypto.createHash('sha256').update(logString).digest('hex');

    const newLog = {
      _id: uuidv4(),
      ...logData,
      previousHash,
      hash,
      timestamp
    };

    db.data.logs.push(newLog);
    db.save();
    return newLog;
  }

  static findOne() {
    // Return a helper for sorting
    return {
      sort: (params) => {
        // Mock the Mongoose sort({ timestamp: -1 })
        const sorted = [...db.data.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        return sorted[0] || null;
      }
    };
  }

  static countDocuments(query = {}) {
    let count = 0;
    for (const log of db.data.logs) {
      let match = true;
      for (const key in query) {
        if (log[key] !== query[key]) match = false;
      }
      if (match) count++;
    }
    return count;
  }

  static find(query = {}) {
    // Basic find with chained sort/limit/populate for Dashboard
    let results = db.data.logs.filter(log => {
      let match = true;
      for (const key in query) {
        if (log[key] !== query[key]) match = false;
      }
      return match;
    });

    return {
      sort: (params) => {
        results.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        return {
          limit: (n) => {
            results = results.slice(0, n);
            return {
              populate: (field, select) => {
                // Mock populate for 'fileId'
                if (field === 'fileId') {
                  results = results.map(log => {
                    if (log.fileId) {
                      const file = db.data.files.find(f => f._id === log.fileId);
                      if (file) {
                        return { ...log, fileId: { _id: file._id, originalName: file.originalName, uuid: file.uuid } };
                      }
                    }
                    return log;
                  });
                }
                return Promise.resolve(results);
              }
            };
          }
        };
      }
    };
  }
}

module.exports = AccessLog;
