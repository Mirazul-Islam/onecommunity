import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bell, CalendarPlus, Clock, Hourglass, MapPin, Navigation, Phone, Info } from "lucide-react";
import { getAnnouncement } from "@/lib/data";
import { announcementUrl, formatEventDate, mapsUrl, timeAgo, TYPE_META } from "@/lib/announcements";
import { duas, narrations } from "@/lib/content";
import { TypeBadge } from "@/components/announcement-card";
import { ShareButton } from "@/components/share-button";
import { JanazahArt, SickVisitArt, Divider } from "@/components/art";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAnnouncement(Number((await params).id));
  if (!a) return { title: "Announcement" };
  const title = a.type === "janazah" ? `Janazah — ${a.person_name}` : `Visit ${a.person_name}`;
  return { title, description: TYPE_META[a.type].blurb };
}

export default async function AnnouncementPage({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const a = await getAnnouncement(id);
  if (!a) notFound();

  const isJanazah = a.type === "janazah";
  const when = formatEventDate(a.event_at);
  const place = [a.location, a.location_detail].filter(Boolean).join(", ");
  const dua = isJanazah ? duas[2] : duas[0];
  const healing = duas[1];
  const hadith = isJanazah ? narrations[4] : narrations[1];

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
              href="/announcements"
              className={`inline-flex items-center gap-1.5 text-sm ${isJanazah ? "text-sand/70 hover:text-sand" : "text-ink/60 hover:text-ink"}`}
            >
              <ArrowLeft className="size-4" /> All announcements
            </Link>
            <p lang="ar" className={`arabic mt-6 text-left text-3xl sm:text-4xl ${isJanazah ? "text-gold-light" : "text-[#8a4a3b]"}`}>
              {TYPE_META[a.type].arabic}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <TypeBadge type={a.type} className={isJanazah ? "bg-gold-light/15" : ""} />
              {a.status === "archived" && (
                <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-medium">Past announcement</span>
              )}
              <span className={`text-xs ${isJanazah ? "text-sand/60" : "text-ink/55"}`}>Posted {timeAgo(a.created_at)}</span>
            </div>
            <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-5xl">{a.person_name}</h1>
            {a.subtitle && <p className={`mt-2 text-lg ${isJanazah ? "text-sand/75" : "text-ink/70"}`}>{a.subtitle}</p>}
            <p className={`mt-5 max-w-xl leading-relaxed ${isJanazah ? "text-sand/80" : "text-ink/75"}`}>
              {isJanazah
                ? "Inna lillahi wa inna ilayhi raji‘un. Please join the janazah prayer, make du‘a for the deceased, and offer your condolences to the family."
                : "Our brother or sister is unwell. Please visit if you can, keep them in your du‘as, and offer the family any help they need."}
            </p>
          </div>
          <div className="mx-auto hidden w-full max-w-[260px] lg:block">
            {isJanazah ? <JanazahArt id="detail-art" className="w-full drop-shadow-2xl" /> : <SickVisitArt id="detail-art" className="w-full drop-shadow-2xl" />}
          </div>
        </div>
      </header>

      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1.5fr_1fr] lg:py-16">
        <div className="space-y-6">
          {/* key facts */}
          <div className="grid gap-4 sm:grid-cols-2">
            {(when || a.event_note) && (
              <Fact icon={<Clock className="size-5" />} label={isJanazah ? "Janazah prayer" : "Visiting hours"}>
                {a.event_note && <p className="font-semibold">{a.event_note}</p>}
                {when && <p className={a.event_note ? "text-muted" : "font-semibold"}>{when.date}<br />{when.time}</p>}
                {a.event_at && (
                  <a href={`/announcements/${a.id}/calendar.ics`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                    <CalendarPlus className="size-4" /> Add to calendar
                  </a>
                )}
              </Fact>
            )}
            {place && (
              <Fact icon={<MapPin className="size-5" />} label={isJanazah ? "Masjid" : "Location"}>
                <p className="font-semibold">{a.location}</p>
                {a.location_detail && <p className="text-muted">{a.location_detail}</p>}
                <a href={mapsUrl(place)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                  <Navigation className="size-4" /> Get directions
                </a>
              </Fact>
            )}
            {a.secondary_location && (
              <Fact icon={<Hourglass className="size-5" />} label="Burial">
                <p className="font-semibold">{a.secondary_location}</p>
                <a href={mapsUrl(a.secondary_location)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                  <Navigation className="size-4" /> Get directions
                </a>
              </Fact>
            )}
            {a.contact && (
              <Fact icon={<Phone className="size-5" />} label="Family contact">
                <p className="whitespace-pre-line font-semibold">{a.contact}</p>
              </Fact>
            )}
          </div>

          {a.details && (
            <section className="card p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Info className="size-5 text-gold" /> Details
              </h2>
              <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/85">{a.details}</p>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <ShareButton
              title={isJanazah ? `Janazah — ${a.person_name}` : `Visit ${a.person_name}`}
              text={isJanazah ? `Janazah for ${a.person_name}. Please attend and make du'a.` : `${a.person_name} is unwell. Please visit and make du'a.`}
              url={announcementUrl(a.id)}
            />
            <Link href="/subscribe" className="btn-primary">
              <Bell className="size-4" /> Get alerts like this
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
              <p className="mt-3 text-sm italic text-sand/80">{dua.transliteration}</p>
              <p className="mt-2 text-sm text-sand/90">“{dua.meaning}”</p>
              <p className="mt-3 text-xs text-sand/50">{dua.source}</p>
              {!isJanazah && (
                <>
                  <Divider className="my-6 w-32 text-gold-light/70" />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">{healing.title}</p>
                  <p lang="ar" className="arabic mt-4 text-2xl text-sand">{healing.arabic}</p>
                  <p className="mt-3 text-sm italic text-sand/80">{healing.transliteration}</p>
                  <p className="mt-2 text-sm text-sand/90">“{healing.meaning}”</p>
                </>
              )}
            </div>
          </section>

          <figure className="card p-6">
            <blockquote className="font-display text-lg leading-relaxed">“{hadith.text}”</blockquote>
            <figcaption className="mt-3 text-sm text-gold">{hadith.source}</figcaption>
          </figure>

          <Link href={isJanazah ? "/guidance#janazah" : "/guidance#sick"} className="card flex items-center justify-between gap-4 p-6 transition hover:shadow-lift">
            <span>
              <span className="block font-semibold">{isJanazah ? "How to pray janazah" : "Etiquette of visiting the sick"}</span>
              <span className="block text-sm text-muted">A short, step-by-step guide</span>
            </span>
            <ArrowLeft className="size-5 rotate-180 text-emerald" />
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
