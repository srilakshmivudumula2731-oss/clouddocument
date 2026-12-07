const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.json');

const defaultData = {
  files: [],
  logs: [],
  otps: []
};

class JSONDatabase {
  constructor() {
    this.data = defaultData;
    this.init();
  }

  init() {
    if (!fs.existsSync(dbPath)) {
      this.write();
    } else {
      this.read();
    }
  }

  read() {
    try {
      const rawData = fs.readFileSync(dbPath, 'utf-8');
      this.data = JSON.parse(rawData);
    } catch (error) {
      console.error('Error reading database:', error);
      this.data = defaultData;
    }
  }

  write() {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error writing database:', error);
    }
  }

  // Getters for collections
  getFiles() { return this.data.files; }
  getLogs() { return this.data.logs; }
  getOtps() { return this.data.otps; }

  // Saves the entire state
  save() {
    this.write();
  }
}

const db = new JSONDatabase();
module.exports = db;
