import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');
const defaultDatabasePath = path.resolve(process.cwd(), 'data', 'indices.sqlite');

export function resolveDatabasePath(databasePath = process.env.DATABASE_PATH) {
  return path.resolve(process.cwd(), databasePath || defaultDatabasePath);
}

export function openDatabase(databasePath = process.env.DATABASE_PATH) {
  const resolved = resolveDatabasePath(databasePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const db = new Database(resolved);
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return db;
}
