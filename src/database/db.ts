import Database from "better-sqlite3";

import { mkdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";

import { env } from "../config/env.js";

const databasePath = isAbsolute(env.DATABASE_PATH)
  ? env.DATABASE_PATH
  : resolve(process.cwd(), env.DATABASE_PATH);

mkdirSync(dirname(databasePath), { recursive: true });

export const db: InstanceType<typeof Database> = new Database(databasePath);

// Настройки производительности и целостности
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");
db.pragma("synchronous = NORMAL");

// Загружаем SQL-схему
const schemaPath = resolve(
  process.cwd(),
  "src/database/schema.sql"
);

const schema = readFileSync(schemaPath, "utf-8");

// Создаём таблицы
db.exec(schema);

// Фиксируем версию схемы
const now = Math.floor(Date.now() / 1000);

db.prepare(`
  INSERT OR IGNORE INTO schema_migrations
  (version, applied_at)
  VALUES (?, ?)
`).run(1, now);

export function closeDatabase(): void {
  if (db.open) {
    db.close();
  }
}

console.log(`SQLite connected: ${databasePath}`);
