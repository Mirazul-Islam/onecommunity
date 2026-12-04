import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bell, CalendarPlus, Clock, Hourglass, MapPin, Navigation, Phone, Info } from "lucide-react";
import { getAnnouncement } from "@/lib/data";
import { announcementUrl, formatEventDate, mapsUrl, timeAgo, TYPE_META } from "@/lib/announcements";
import { getDuas, narration } from "@/lib/content";
import { NarrationCard } from "@/components/narration-card";
import { TypeBadge } from "@/components/announcement-card";
import { ShareButton } from "@/components/share-button";
import { JanazahArt, SickVisitArt, Divider } from "@/components/art";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) return null;
  return getAnnouncement(id).catch(() => null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ t }, a] = await Promise.all([getI18n(), load((await params).id)]);
  if (!a) return { title: t.announcements.metaTitle };
  const title = a.type === "janazah" ? t.detail.metaJanazah(a.person_name) : t.detail.metaSick(a.person_name);
  return { title, description: t.types[a.type].blurb };
}

export default async function AnnouncementPage({ params }: Props) {
  const { id: raw } = await params;
  if (!Number.isInteger(Number(raw))) notFound();
  const [{ lang, t }, a] = await Promise.all([getI18n(), getAnnouncement(Number(raw))]);
  if (!a) notFound();

  const d = t.detail;
  const l = (path: string) => localePath(lang, path);
  const isJanazah = a.type === "janazah";
  const when = formatEventDate(a.event_at, "long", lang);
  const place = [a.location, a.location_detail].filter(Boolean).join(", ");
  const duas = getDuas(lang);
  const dua = isJanazah ? duas[2] : duas[0];
  const healing = duas[1];
  const hadith = narration(isJanazah ? "two-qirats" : "seventy-thousand-angels");
  const linkCls = "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline";

  return (
    <article>
      {/* header */}
      <header className={`relative overflow-hidden ${isJanazah ? "bg-ink text-sand" : "bg-[#f6dcc4] text-ink"}`}>
        <div
          className="pattern-bg absolute inset-0"
          style={isJanazah ? { backgroundImage: "url(/pattern-light.svg)" } : undefined}
        />
        <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Link
              href={l("/announcements")}
              className={`inline-flex items-center gap-1.5 text-sm ${isJanazah ? "text-sand/80 hover:text-sand" : "text-ink/75 hover:text-ink"}`}
            >
              <ArrowLeft className="size-4 rtl:rotate-180" /> {d.back}
            </Link>
            <p lang="ar" className={`arabic mt-6 text-start text-3xl sm:text-4xl ${isJanazah ? "text-gold-light" : "text-[#8a4a3b]"}`}>
              {TYPE_META[a.type].arabic}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <TypeBadge type={a.type} lang={lang} className={isJanazah ? "bg-gold-light/15" : ""} />
              {a.status === "archived" && (
                <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-medium">{d.past}</span>
              )}
              <span className={`text-xs ${isJanazah ? "text-sand/75" : "text-ink/70"}`}>{d.posted(timeAgo(a.created_at, lang))}</span>
            </div>
            <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-5xl">{a.person_name}</h1>
            {a.subtitle && <p className={`mt-2 text-lg ${isJanazah ? "text-sand/75" : "text-ink/70"}`}>{a.subtitle}</p>}
            <p className={`mt-5 max-w-xl leading-relaxed ${isJanazah ? "text-sand/80" : "text-ink/75"}`}>
              {isJanazah ? d.janazahIntro : d.sickIntro}
            </p>
          </div>
          <div className="mx-auto hidden w-full max-w-[260px] lg:block">
            {isJanazah ? <JanazahArt id="detail-art" className="w-full drop-shadow-2xl" /> : <SickVisitArt id="detail-art" className="w-full drop-shadow-2xl" />}
          </div>
        </div>
      </header>

      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1.5fr_1fr] lg:py-16">
        <div className="space-y-6">
          {/* key facts — names, places and notes are entered by the admin and shown as written */}
          <div className="grid gap-4 sm:grid-cols-2">
            {(when || a.event_note) && (
              <Fact icon={<Clock className="size-5" />} label={isJanazah ? d.prayer : d.visiting}>
                {a.event_note && <p dir="auto" className="font-semibold">{a.event_note}</p>}
                {when && <p className={a.event_note ? "text-muted" : "font-semibold"}>{when.date}<br />{when.time}</p>}
                {a.event_at && (
                  <a href={`/announcements/${a.id}/calendar.ics`} className={linkCls}>
                    <CalendarPlus className="size-4" /> {d.addToCalendar}
                  </a>
                )}
              </Fact>
            )}
            {place && (
              <Fact icon={<MapPin className="size-5" />} label={isJanazah ? d.masjid : d.location}>
                <p dir="auto" className="font-semibold">{a.location}</p>
                {a.location_detail && <p dir="auto" className="text-muted">{a.location_detail}</p>}
                <a href={mapsUrl(place)} target="_blank" rel="noreferrer" className={linkCls}>
                  <Navigation className="size-4" /> {d.directions}
                </a>
              </Fact>
            )}
            {a.secondary_location && (
              <Fact icon={<Hourglass className="size-5" />} label={d.burial}>
                <p dir="auto" className="font-semibold">{a.secondary_location}</p>
                <a href={mapsUrl(a.secondary_location)} target="_blank" rel="noreferrer" className={linkCls}>
                  <Navigation className="size-4" /> {d.directions}
                </a>
              </Fact>
            )}
            {a.contact && (
              <Fact icon={<Phone className="size-5" />} label={d.contact}>
                <p dir="auto" className="whitespace-pre-line font-semibold">{a.contact}</p>
              </Fact>
            )}
          </div>

          {a.details && (
            <section className="card p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Info className="size-5 text-gold" /> {d.details}
              </h2>
              <p dir="auto" className="mt-4 whitespace-pre-line leading-relaxed text-ink/85">{a.details}</p>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <ShareButton
              title={isJanazah ? d.metaJanazah(a.person_name) : d.metaSick(a.person_name)}
              text={isJanazah ? d.shareJanazah(a.person_name) : d.shareSick(a.person_name)}
              url={announcementUrl(a.id, lang)}
            />
            <Link href={l("/subscribe")} className="btn-primary">
              <Bell className="size-4" /> {d.getAlertsLike}
            </Link>
          </div>
        </div>

        {/* sidebar */}
        <aside className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl bg-pine p-6 text-sand shadow-lift sm:p-8">
            <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">{dua.title}</p>
              <p lang="ar" className="arabic mt-4 text-3xl text-sand">{dua.arabic}</p>
              {dua.transliteration && <p className="mt-3 text-sm italic text-sand/80">{dua.transliteration}</p>}
              {dua.meaning && <p className="mt-2 text-sm text-sand/90">“{dua.meaning}”</p>}
              <p className="mt-3 text-xs text-sand/75">{dua.source}</p>
              {!isJanazah && (
                <>
                  <Divider className="my-6 w-32 text-gold-light/70" />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">{healing.title}</p>
                  <p lang="ar" className="arabic mt-4 text-2xl text-sand">{healing.arabic}</p>
                  {healing.transliteration && <p className="mt-3 text-sm italic text-sand/80">{healing.transliteration}</p>}
                  {healing.meaning && <p className="mt-2 text-sm text-sand/90">“{healing.meaning}”</p>}
                </>
              )}
            </div>
          </section>

          <NarrationCard n={hadith} lang={lang} />

          <Link href={l("/guidance") + (isJanazah ? "#janazah" : "#sick")} className="card flex items-center justify-between gap-4 p-6 transition hover:shadow-lift">
            <span>
              <span className="block font-semibold">{isJanazah ? d.guideJanazah : d.guideSick}</span>
              <span className="block text-sm text-muted">{d.guideSub}</span>
            </span>
            <ArrowLeft className="size-5 rotate-180 text-emerald rtl:rotate-0" />
          </Link>
        </aside>
      </div>
    </article>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        <span className="grid size-9 place-items-center rounded-xl bg-mint text-emerald">{icon}</span>
        {label}
      </div>
      <div className="mt-4 leading-relaxed">{children}</div>
    </div>
  );
}
