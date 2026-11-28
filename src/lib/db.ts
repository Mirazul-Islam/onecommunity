import "server-only";
import { createClient, type Client, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL UNIQUE,
    name TEXT,
    notify_janazah INTEGER NOT NULL DEFAULT 1,
    notify_sick INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'active',
    consent_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS verifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    purpose TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    payload TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_verifications_phone ON verifications(phone, purpose)`,
  `CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    person_name TEXT NOT NULL,
    subtitle TEXT,
    event_at TEXT,
    event_note TEXT,
    location TEXT,
    location_detail TEXT,
    secondary_location TEXT,
    details TEXT,
    contact TEXT,
    sms_body TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    notified_at TEXT,
    sent_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    announcement_id INTEGER,
    phone TEXT NOT NULL,
    status TEXT NOT NULL,
    provider_id TEXT,
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS rate_events (
    key TEXT NOT NULL,
    at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_rate_events ON rate_events(key, at)`,
];

const globalForDb = globalThis as unknown as { __db?: Client; __dbReady?: Promise<void> };

function client(): Client {
  if (!globalForDb.__db) {
    const url = process.env.DATABASE_URL || "file:./data/community.db";
    if (url.startsWith("file:")) {
      const file = url.slice("file:".length);
      fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    }
    globalForDb.__db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  }
  return globalForDb.__db;
}

async function ready(): Promise<Client> {
  const db = client();
  if (!globalForDb.__dbReady) {
    globalForDb.__dbReady = (async () => {
      for (const stmt of SCHEMA) await db.execute(stmt);
    })().catch((err) => {
      globalForDb.__dbReady = undefined;
      throw err;
    });
  }
  await globalForDb.__dbReady;
  return db;
}

export async function query<T = Record<string, unknown>>(sql: string, args: InValue[] = []): Promise<T[]> {
  const db = await ready();
  const res = await db.execute({ sql, args });
  return res.rows.map((r) => ({ ...r }) as T);
}

export async function queryOne<T = Record<string, unknown>>(sql: string, args: InValue[] = []): Promise<T | null> {
  const rows = await query<T>(sql, args);
  return rows[0] ?? null;
}

export async function run(sql: string, args: InValue[] = []) {
  const db = await ready();
  const res = await db.execute({ sql, args });
  return { changes: res.rowsAffected, lastId: res.lastInsertRowid != null ? Number(res.lastInsertRowid) : null };
}
