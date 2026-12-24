import { isAdmin } from "@/lib/auth";
import { listSubscribers } from "@/lib/data";

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = (await listSubscribers()).reverse() as unknown as Record<string, unknown>[];
  const cols = ["name", "gender", "phone", "notify_janazah", "notify_sick", "status", "consent_at", "created_at"];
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
