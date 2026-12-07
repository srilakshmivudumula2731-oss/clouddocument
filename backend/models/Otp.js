const db = require('../utils/db');
const { v4: uuidv4 } = require('uuid');

class Otp {
  static create(otpData) {
    const newOtp = {
      _id: uuidv4(),
      ...otpData
    };
    db.data.otps.push(newOtp);
    db.save();
    return newOtp;
  }

  static findOne(query) {
    return db.data.otps.find(o => {
      let match = true;
      for (const key in query) {
        if (o[key] !== query[key]) match = false;
      }
      return match;
    });
  }

  static deleteMany(query) {
    const initialLength = db.data.otps.length;
    db.data.otps = db.data.otps.filter(o => {
      let match = true;
      for (const key in query) {
        if (o[key] !== query[key]) match = false;
      }
      return !match;
    });
    if (db.data.otps.length !== initialLength) {
      db.save();
    }
  }

  static deleteOne(query) {
    const index = db.data.otps.findIndex(o => {
      let match = true;
      for (const key in query) {
        if (o[key] !== query[key]) match = false;
      }
      return match;
    });
    
    if (index !== -1) {
      db.data.otps.splice(index, 1);
      db.save();
    }
  }
}

module.exports = Otp;
