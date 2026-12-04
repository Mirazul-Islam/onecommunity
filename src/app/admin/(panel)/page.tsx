import Link from "next/link";
import { AlertTriangle, ArrowRight, BellRing, HeartPulse, Inbox, Moon, Send, Users } from "lucide-react";
import { countPendingReports, listAnnouncements, orFallback, subscriberStats } from "@/lib/data";
import { smsConfigured } from "@/lib/sms";
import { formatEventDate, timeAgo } from "@/lib/announcements";
import { TypeBadge } from "@/components/announcement-card";

export default async function AdminDashboard() {
  const [stats, announcements, pendingReports] = await Promise.all([
    subscriberStats(),
    listAnnouncements({ limit: 30 }),
    orFallback(countPendingReports(), 0),
  ]);
  const activeCount = announcements.filter((a) => a.status === "active").length;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-medium sm:text-4xl">Assalamu alaikum</h1>
        <p className="mt-1 text-muted">Post an announcement and the community will be notified by text.</p>
      </div>

      {!smsConfigured() && (
        <div className="flex gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-4 text-sm">
          <AlertTriangle className="size-5 shrink-0 text-gold" />
          <p>
            <strong>SMS is in dev mode.</strong> Texts are printed to the server console instead of being sent. Add
            your Twilio credentials (see <code>.env.example</code>) to send real messages.
          </p>
        </div>
      )}

      {pendingReports > 0 && (
        <Link
          href="/admin/reports"
          className="flex flex-wrap items-center gap-4 rounded-3xl border border-gold/50 bg-gold/10 p-5 transition hover:bg-gold/15"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-gold text-ink">
            <Inbox className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-semibold">
              {pendingReports} report{pendingReports === 1 ? "" : "s"} from the community waiting for review
            </span>
            <span className="block text-sm text-ink/70">Check the details and publish, or dismiss.</span>
          </span>
          <span className="btn-gold py-2.5">Review <ArrowRight className="size-4" /></span>
        </Link>
      )}

      {/* quick actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/announcements/new?type=janazah"
          className="group relative overflow-hidden rounded-3xl bg-pine p-7 text-sand shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
          <div className="relative flex items-center gap-5">
            <span className="grid size-14 place-items-center rounded-2xl bg-gold-light/15 text-gold-light">
              <Moon className="size-7" />
            </span>
            <span>
              <span className="block text-xl font-semibold">Announce a janazah</span>
              <span className="block text-sm text-sand/70">Notify {stats.janazah} subscriber{stats.janazah === 1 ? "" : "s"}</span>
            </span>
          </div>
        </Link>
        <Link
          href="/admin/announcements/new?type=sick"
          className="group relative overflow-hidden rounded-3xl bg-[#f6dcc4] p-7 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="pattern-bg absolute inset-0" />
          <div className="relative flex items-center gap-5">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/60 text-[#8a4a3b]">
              <HeartPulse className="size-7" />
            </span>
            <span>
              <span className="block text-xl font-semibold">Someone is sick</span>
              <span className="block text-sm text-ink/60">Notify {stats.sick} subscriber{stats.sick === 1 ? "" : "s"}</span>
            </span>
          </div>
        </Link>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Subscribers", value: stats.total, icon: Users },
          { label: "Janazah alerts", value: stats.janazah, icon: Moon },
          { label: "Sick-visit alerts", value: stats.sick, icon: HeartPulse },
          { label: "Live announcements", value: activeCount, icon: BellRing },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <s.icon className="size-5 text-gold" />
            <p className="mt-3 font-display text-3xl font-semibold">{s.value.toLocaleString()}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {/* announcements */}
      <section>
        <h2 className="text-2xl font-medium">Announcements</h2>
        {announcements.length === 0 ? (
          <p className="card mt-4 p-8 text-center text-muted">No announcements yet.</p>
        ) : (
          <div className="card mt-4 overflow-hidden">
            <ul className="divide-y divide-linen">
              {announcements.map((a) => {
                const when = formatEventDate(a.event_at, "short");
                return (
                  <li key={a.id}>
                    <Link href={`/admin/announcements/${a.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition hover:bg-sand/60">
                      <TypeBadge type={a.type} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{a.person_name}</span>
                        <span className="block truncate text-sm text-muted">
                          {[when?.full, a.location].filter(Boolean).join(" · ") || "—"}
                        </span>
                      </span>
                      <span className="flex items-center gap-3 text-xs text-muted">
                        {a.notified_at ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 font-medium text-emerald">
                            <Send className="size-3" /> {a.sent_count} sent
                          </span>
                        ) : (
                          <span className="rounded-full bg-sand px-2.5 py-1">Not texted</span>
                        )}
                        {a.status === "archived" && <span className="rounded-full bg-linen px-2.5 py-1">Archived</span>}
                        <span className="hidden sm:inline">{timeAgo(a.created_at)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
