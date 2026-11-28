import "server-only";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { query, run } from "./db";

export function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

/**
 * Sliding-window rate limit backed by the database.
 * Returns true when the action is allowed (and records it).
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const now = Date.now();
  const since = now - windowSeconds * 1000;
  await run(`DELETE FROM rate_events WHERE at < ?`, [now - 24 * 3600 * 1000]);
  const rows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM rate_events WHERE key = ? AND at > ?`, [key, since]);
  if (Number(rows[0]?.n ?? 0) >= limit) return false;
  await run(`INSERT INTO rate_events (key, at) VALUES (?, ?)`, [key, now]);
  return true;
}
