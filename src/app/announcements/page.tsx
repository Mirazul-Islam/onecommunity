import type { Metadata } from "next";
import Link from "next/link";
import { Bell, MessageSquarePlus } from "lucide-react";
import { AnnouncementCard } from "@/components/announcement-card";
import { listAnnouncements, orFallback } from "@/lib/data";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.announcements.metaTitle, description: t.announcements.metaDescription };
}
export const dynamic = "force-dynamic";

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type: rawType } = await searchParams;
  const type = rawType === "janazah" || rawType === "sick" ? rawType : undefined;
  const [{ lang, t }, active, past] = await Promise.all([
    getI18n(),
    orFallback(listAnnouncements({ status: "active", type }), []),
    orFallback(listAnnouncements({ status: "archived", type, limit: 12 }), []),
  ]);
  const p = t.announcements;
  const l = (path: string) => localePath(lang, path);
  const tabs = [
    { key: "", label: p.tabs.all },
    { key: "janazah", label: p.tabs.janazah },
    { key: "sick", label: p.tabs.sick },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-pine text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-14 sm:py-20">
          <span className="eyebrow text-gold-light">{p.eyebrow}</span>
          <h1 className="mt-3 max-w-2xl text-4xl font-medium leading-tight sm:text-5xl">{p.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-sand/75">{p.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={l("/subscribe")} className="btn-gold">
              <Bell className="size-4" /> {p.cta}
            </Link>
            <Link href={l("/report")} className="btn-light">
              <MessageSquarePlus className="size-4" /> {t.report.cta.button}
            </Link>
          </div>
        </div>
      </section>

      <div className="container-x py-12 sm:py-16">
        <nav className="flex gap-2 overflow-x-auto pb-1" aria-label={p.filterLabel}>
          {tabs.map((tab) => {
            const isActive = (type ?? "") === tab.key;
            return (
              <Link
                key={tab.key}
                href={l(tab.key ? `/announcements?type=${tab.key}` : "/announcements")}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  isActive ? "bg-ink text-sand shadow-soft" : "border border-linen bg-white text-ink/75 hover:border-ink/25"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <h2 className="mt-10 text-2xl font-medium">{p.current}</h2>
        {active.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((a) => <AnnouncementCard key={a.id} a={a} lang={lang} />)}
          </div>
        ) : (
          <p className="card mt-6 px-6 py-10 text-center text-muted">{p.empty}</p>
        )}

        {past.length > 0 && (
          <>
            <h2 className="mt-16 text-2xl font-medium">{p.recently}</h2>
            <p className="mt-1 text-sm text-muted">{p.keepInDuas}</p>
            <ul className="mt-6 divide-y divide-linen overflow-hidden rounded-3xl border border-linen bg-white">
              {past.map((a) => (
                <li key={a.id}>
                  <Link href={l(`/announcements/${a.id}`)} className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-sand/60">
                    <span>
                      <span className="font-medium">{a.person_name}</span>
                      {a.subtitle && <span className="text-sm text-muted"> · {a.subtitle}</span>}
                    </span>
                    <span className="shrink-0 text-xs font-medium uppercase tracking-wider text-muted">
                      {a.type === "janazah" ? p.pastJanazah : p.pastSick}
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
