import fs from 'fs';
import path from 'path';
import { DataStore } from './types';

const DATA_FILE = process.env.DB_FILE || path.join(__dirname, '../data/db.json');

const defaultData: DataStore = {
  activities: [],
  completions: []
};

export class Database {
  private readData(): DataStore {
    try {
      if (!fs.existsSync(DATA_FILE)) {
        this.writeData(defaultData);
        return defaultData;
      }
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(fileContent);
    } catch (error) {
      console.error('Error reading database:', error);
      return defaultData;
    }
  }

  private writeData(data: DataStore): void {
    try {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error writing database:', error);
    }
  }

  getAll(): DataStore {
    return this.readData();
  }

  save(data: DataStore): void {
    this.writeData(data);
  }
}

export const db = new Database();
