import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'gympro.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize sql.js
const SQL = await initSqlJs();

// Load existing database or create new one
let rawDb;
if (fs.existsSync(DB_PATH)) {
  const buffer = fs.readFileSync(DB_PATH);
  rawDb = new SQL.Database(buffer);
} else {
  rawDb = new SQL.Database();
}

// Enable foreign keys
rawDb.run('PRAGMA foreign_keys = ON');

// Initialize schema
const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
rawDb.run(schema);

// Save to disk helper
function saveToDisk() {
  const data = rawDb.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// Create a wrapper that mimics better-sqlite3 API
// so all existing route code works without changes
const db = {
  prepare(sql) {
    return {
      get(...params) {
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) {
          stmt.bind(params);
        }
        if (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          const row = {};
          cols.forEach((col, i) => { row[col] = vals[i]; });
          stmt.free();
          return row;
        }
        stmt.free();
        return undefined;
      },
      all(...params) {
        const results = [];
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) {
          stmt.bind(params);
        }
        while (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          const row = {};
          cols.forEach((col, i) => { row[col] = vals[i]; });
          results.push(row);
        }
        stmt.free();
        return results;
      },
      run(...params) {
        rawDb.run(sql, params);
        saveToDisk();
        return { changes: rawDb.getRowsModified() };
      }
    };
  },
  exec(sql) {
    rawDb.run(sql);
    saveToDisk();
  },
  pragma(pragmaStr) {
    rawDb.run(`PRAGMA ${pragmaStr}`);
  },
  close() {
    saveToDisk();
    rawDb.close();
  }
};

// Save initial state
saveToDisk();

export default db;
