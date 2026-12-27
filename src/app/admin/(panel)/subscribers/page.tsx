import { Download, Search, Trash2 } from "lucide-react";
import { formatPhone, normalizePhone } from "@/lib/phone";
import { removeSubscriber } from "@/lib/admin-actions";
import { listSubscribers, subscriberStats } from "@/lib/data";
import { timeAgo } from "@/lib/announcements";
import { GenderSelect } from "@/components/gender-select";
import { ConfirmButton } from "@/components/confirm-button";

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "active" } = await searchParams;
  const term = q.trim();
  const digits = term.replace(/\D/g, "");
  const phoneTerm = (normalizePhone(term) ?? digits).replace(/^\+/, "");
  const all = await listSubscribers(status === "unsubscribed" ? "unsubscribed" : "active");
  const rows = term
    ? all.filter(
        (r) => (r.name ?? "").toLowerCase().includes(term.toLowerCase()) || (digits.length >= 3 && r.phone.includes(phoneTerm)),
      )
    : all;
  const stats = await subscriberStats();
  const men = all.filter((r) => r.gender === "male").length;
  const women = all.filter((r) => r.gender === "female").length;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium sm:text-4xl">Subscribers</h1>
          <p className="mt-1 text-muted">
            {stats.total} active · {stats.janazah} janazah · {stats.sick} sick-visit
          </p>
          <p className="mt-1 text-sm text-muted">
            {status === "unsubscribed" ? "Unsubscribed" : "Active"}: {men} male · {women} female · {all.length - men - women} not set
          </p>
        </div>
        <a href="/admin/export" className="btn-ghost">
          <Download className="size-4" /> Export CSV
        </a>
      </div>

      <form className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search by name or number" className="field pl-11" />
        </div>
        <select name="status" defaultValue={status} className="field w-auto">
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <button className="btn-primary">Search</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-linen bg-sand/60 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Gender</th>
              <th className="px-5 py-3 font-medium">Alerts</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-linen">
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-muted">No subscribers found.</td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.phone} className="hover:bg-sand/40">
                <td className="px-5 py-3 font-medium">{r.name || <span className="text-muted">—</span>}</td>
                <td className="px-5 py-3 font-mono">{formatPhone(r.phone)}</td>
                <td className="px-5 py-3"><GenderSelect phone={r.phone} gender={r.gender} label={r.name || formatPhone(r.phone)} /></td>
                <td className="px-5 py-3">
                  <span className="flex gap-1.5">
                    {r.notify_janazah && <span className="rounded-full bg-pine px-2 py-0.5 text-xs text-gold-light">Janazah</span>}
                    {r.notify_sick && <span className="rounded-full bg-[#f8e3d3] px-2 py-0.5 text-xs text-[#8a4a3b]">Sick</span>}
                  </span>
                </td>
                <td className="px-5 py-3 text-muted">{timeAgo(r.created_at)}</td>
                <td className="px-5 py-3 text-right">
                  <form action={removeSubscriber.bind(null, r.phone)}>
                    <ConfirmButton message={`Remove ${formatPhone(r.phone)} permanently?`} className="rounded-full p-2 text-muted hover:bg-rose/10 hover:text-[#8a3b33]">
                      <Trash2 className="size-4" />
                      <span className="sr-only">Remove</span>
                    </ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
