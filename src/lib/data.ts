import "server-only";
import { query, queryOne } from "./db";
import type { Announcement } from "./announcements";

function normalize(a: Announcement): Announcement {
  return { ...a, id: Number(a.id), sent_count: Number(a.sent_count), failed_count: Number(a.failed_count) };
}

export async function getAnnouncement(id: number) {
  const a = await queryOne<Announcement>(`SELECT * FROM announcements WHERE id = ?`, [id]);
  return a ? normalize(a) : null;
}

export async function listAnnouncements(opts: { status?: "active" | "archived"; type?: string; limit?: number } = {}) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts.status) { where.push("status = ?"); args.push(opts.status); }
  if (opts.type) { where.push("type = ?"); args.push(opts.type); }
  const sql = `SELECT * FROM announcements ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY created_at DESC, id DESC LIMIT ?`;
  args.push(opts.limit ?? 50);
  return (await query<Announcement>(sql, args)).map(normalize);
}

export async function subscriberStats() {
  const row = await queryOne<{ total: number; janazah: number; sick: number }>(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(notify_janazah), 0) AS janazah,
            COALESCE(SUM(notify_sick), 0) AS sick
       FROM subscribers WHERE status = 'active'`,
  );
  return { total: Number(row?.total ?? 0), janazah: Number(row?.janazah ?? 0), sick: Number(row?.sick ?? 0) };
}

/** Public pages use this so a database hiccup shows an empty list instead of crashing the page. */
export async function orFallback<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (err) {
    console.error("[data] falling back after database error:", err);
    return fallback;
  }
}
