import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = await query<Record<string, unknown>>(
    `SELECT name, phone, notify_janazah, notify_sick, status, consent_at, created_at FROM subscribers ORDER BY created_at`,
  );
  const cols = ["name", "phone", "notify_janazah", "notify_sick", "status", "consent_at", "created_at"];
  const cell = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s) && !/^\+\d+$/.test(s)) s = "'" + s; // guard against spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
