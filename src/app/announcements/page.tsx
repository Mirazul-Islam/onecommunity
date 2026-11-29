import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { AnnouncementCard } from "@/components/announcement-card";
import { listAnnouncements, orFallback } from "@/lib/data";

export const metadata: Metadata = {
  title: "Announcements",
  description: "Current janazah prayers and community members who would welcome a visit.",
};
export const dynamic = "force-dynamic";

const TABS = [
  { key: "", label: "All" },
  { key: "janazah", label: "Janazah" },
  { key: "sick", label: "Visit the sick" },
];

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type: rawType } = await searchParams;
  const type = rawType === "janazah" || rawType === "sick" ? rawType : undefined;
  const [active, past] = await Promise.all([
    orFallback(listAnnouncements({ status: "active", type }), []),
    orFallback(listAnnouncements({ status: "archived", type, limit: 12 }), []),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-pine text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-14 sm:py-20">
          <span className="eyebrow text-gold-light">Community announcements</span>
          <h1 className="mt-3 max-w-2xl text-4xl font-medium leading-tight sm:text-5xl">
            Stand with your brothers and sisters
          </h1>
          <p className="mt-4 max-w-xl text-lg text-sand/75">
            Janazah prayers and community members who would be comforted by a visit or a du‘a.
          </p>
          <Link href="/subscribe" className="btn-gold mt-8">
            <Bell className="size-4" /> Get these by text
          </Link>
        </div>
      </section>

      <div className="container-x py-12 sm:py-16">
        <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter announcements">
          {TABS.map((t) => {
            const isActive = (type ?? "") === t.key;
            return (
              <Link
                key={t.key}
                href={t.key ? `/announcements?type=${t.key}` : "/announcements"}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  isActive ? "bg-ink text-sand shadow-soft" : "border border-linen bg-white text-ink/75 hover:border-ink/25"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <h2 className="mt-10 text-2xl font-medium">Current</h2>
        {active.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((a) => <AnnouncementCard key={a.id} a={a} />)}
          </div>
        ) : (
          <p className="card mt-6 px-6 py-10 text-center text-muted">
            Alhamdulillah, there are no current announcements.
          </p>
        )}

        {past.length > 0 && (
          <>
            <h2 className="mt-16 text-2xl font-medium">Recently</h2>
            <p className="mt-1 text-sm text-muted">Keep them in your du‘as.</p>
            <ul className="mt-6 divide-y divide-linen overflow-hidden rounded-3xl border border-linen bg-white">
              {past.map((a) => (
                <li key={a.id}>
                  <Link href={`/announcements/${a.id}`} className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-sand/60">
                    <span>
                      <span className="font-medium">{a.person_name}</span>
                      {a.subtitle && <span className="text-sm text-muted"> · {a.subtitle}</span>}
                    </span>
                    <span className="shrink-0 text-xs font-medium uppercase tracking-wider text-muted">
                      {a.type === "janazah" ? "Janazah" : "Was unwell"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
