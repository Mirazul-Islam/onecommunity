import "server-only";
import type { Client, InValue } from "@libsql/client";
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

const globalForDb = globalThis as unknown as { __db?: Promise<Client>; __dbReady?: Promise<void> };

/** True on serverless hosts (Netlify, Vercel, AWS Lambda) where the local disk is read-only / temporary. */
const isServerless = Boolean(process.env.NETLIFY || process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL is not set to a hosted database. Serverless hosts like Netlify and Vercel cannot store a " +
        "local SQLite file. Create a free Turso database and set DATABASE_URL (libsql://...) and " +
        "DATABASE_AUTH_TOKEN in your site's environment variables. See README.md → Deploying.",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

async function createDbClient(): Promise<Client> {
  const url = process.env.DATABASE_URL || "file:./data/community.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;

  if (url.startsWith("file:")) {
    if (isServerless) throw new DatabaseNotConfiguredError();
    fs.mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
    const { createClient } = await import("@libsql/client"); // native SQLite, for local files
    return createClient({ url, authToken });
  }
  // Remote database (Turso): the pure-HTTP client needs no native binaries, so it works on any host.
  const { createClient } = await import("@libsql/client/web");
  return createClient({ url: url.replace(/^libsql:/, "https:"), authToken });
}

function client(): Promise<Client> {
  if (!globalForDb.__db) {
    globalForDb.__db = createDbClient().catch((err) => {
      globalForDb.__db = undefined;
      throw err;
    });
  }
  return globalForDb.__db;
}

async function ready(): Promise<Client> {
  const db = await client();
  if (!globalForDb.__dbReady) {
    globalForDb.__dbReady = (async () => {
      await db.batch(SCHEMA, "write");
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
