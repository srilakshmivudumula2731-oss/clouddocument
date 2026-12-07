const db = require('../utils/db');
const { v4: uuidv4 } = require('uuid');

class File {
  static create(fileData) {
    const newFile = {
      _id: uuidv4(),
      ...fileData,
      downloadCount: 0,
      createdAt: new Date().toISOString()
    };
    db.data.files.push(newFile);
    db.save();
    return newFile;
  }

  static findOne(query) {
    return db.data.files.find(f => {
      let match = true;
      for (const key in query) {
        if (f[key] !== query[key]) match = false;
      }
      return match;
    });
  }

  static countDocuments() {
    return db.data.files.length;
  }

  static save(file) {
    const index = db.data.files.findIndex(f => f._id === file._id);
    if (index !== -1) {
      db.data.files[index] = file;
      db.save();
    }
  }

  static deleteOne(query) {
    const initialLength = db.data.files.length;
    db.data.files = db.data.files.filter(f => {
      let match = true;
      for (const key in query) {
        if (f[key] !== query[key]) match = false;
      }
      return !match;
    });
    if (db.data.files.length !== initialLength) {
      db.save();
    }
  }
}

module.exports = File;
