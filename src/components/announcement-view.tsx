import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Bell, CalendarPlus, Clock, Hourglass, Info, MapPin, MessageCircle, Navigation, Phone,
} from "lucide-react";
import { announcementUrl, eventTiming, formatEventDate, mapsUrl, timeAgo, TYPE_META, type Announcement } from "@/lib/announcements";
import { getDuas, getJanazahSteps, getVisitingEtiquette, narration, type Dua } from "@/lib/content";
import { getDict } from "@/lib/dictionaries";
import { localePath, type Lang } from "@/lib/i18n";
import { NarrationCard } from "./narration-card";
import { TypeBadge } from "./announcement-card";
import { ShareButton } from "./share-button";
import { Divider, JanazahArt, SickVisitArt } from "./art";

/**
 * The page a text alert links to. Most visitors arrive on a phone, often in a hurry, so the first screen
 * answers who / when / where, and Directions · Calendar · WhatsApp stay one tap away.
 */
export function AnnouncementView({ a, lang }: { a: Announcement; lang: Lang }) {
  const t = getDict(lang);
  const d = t.detail;
  const l = (path: string) => localePath(lang, path);
  const isJanazah = a.type === "janazah";
  const archived = a.status === "archived";
  const when = formatEventDate(a.event_at, "long", lang);
  const timing = archived ? null : eventTiming(a.event_at, lang);
  const place = [a.location, a.location_detail].filter(Boolean).join(", ");
  const duas = getDuas(lang);
  const url = announcementUrl(a.id, lang);
  const shareText = isJanazah ? d.shareJanazah(a.person_name) : d.shareSick(a.person_name);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
  const calendar = a.event_at ? `/announcements/${a.id}/calendar.ics` : null;
  const directions = place ? mapsUrl(place) : null;

  const tone = isJanazah
    ? { header: "bg-ink text-sand", soft: "text-sand/80", faint: "text-sand/75", accent: "text-gold-light" }
    : { header: "bg-[#f6dcc4] text-ink", soft: "text-ink/80", faint: "text-ink/70", accent: "text-[#8a4a3b]" };

  return (
    <article className="pb-24 lg:pb-0">
      {/* ── header ── */}
      <header className={`relative overflow-hidden ${tone.header}`}>
        <div className="pattern-bg absolute inset-0" style={isJanazah ? { backgroundImage: "url(/pattern-light.svg)" } : undefined} />
        <div className="container-x relative grid items-center gap-8 pb-20 pt-6 sm:pb-24 sm:pt-12 lg:grid-cols-[1.4fr_1fr] lg:pb-28">
          <div>
            <Link href={l("/announcements")} className={`inline-flex items-center gap-1.5 text-sm hover:underline ${tone.faint}`}>
              <ArrowLeft className="size-4 rtl:rotate-180" /> {d.back}
            </Link>
            <p lang="ar" className={`arabic mt-4 text-start text-2xl sm:text-4xl ${tone.accent}`}>{TYPE_META[a.type].arabic}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <TypeBadge type={a.type} lang={lang} className={isJanazah ? "bg-gold-light/15" : ""} />
              {timing && <TimingChip timing={timing} label={d.happeningNow} dark={isJanazah} />}
              {archived && <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-semibold">{d.past}</span>}
              <span className={`text-xs ${tone.faint}`}>{d.posted(timeAgo(a.created_at, lang))}</span>
            </div>
            <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-6xl">{a.person_name}</h1>
            {a.subtitle && <p className={`mt-2 text-lg sm:text-xl ${tone.soft}`}>{a.subtitle}</p>}
            <p className={`mt-4 max-w-xl leading-relaxed ${tone.soft}`}>{archived ? d.archivedNote : isJanazah ? d.janazahIntro : d.sickIntro}</p>
          </div>
          <div className="mx-auto hidden w-full max-w-[240px] lg:block">
            {isJanazah ? <JanazahArt id="detail-art" className="w-full drop-shadow-2xl" /> : <SickVisitArt id="detail-art" className="w-full drop-shadow-2xl" />}
          </div>
        </div>
      </header>

      <div className="container-x relative -mt-16 grid gap-8 lg:-mt-20 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-8">
          {/* ── key information ── */}
          <section className="card overflow-hidden bg-white" aria-label={`${d.when} · ${d.where}`}>
            <div className="divide-y divide-linen">
              {(when || a.event_note) && (
                <InfoRow icon={<Clock className="size-5" />} label={isJanazah ? d.prayer : d.visiting}>
                  {when && (
                    <p className="text-xl font-semibold leading-snug sm:text-2xl">
                      <span className="block sm:inline">{when.date}</span>
                      <span className="hidden text-muted sm:inline"> · </span>
                      <bdi className="whitespace-nowrap">{when.time}</bdi>
                    </p>
                  )}
                  {a.event_note && <p dir="auto" className={when ? "mt-1 text-muted" : "text-xl font-semibold"}>{a.event_note}</p>}
                  {timing?.state === "past" && <p className="mt-1 text-sm text-muted">{d.passed}</p>}
                  {calendar && !archived && (
                    <a href={calendar} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                      <CalendarPlus className="size-4" /> {d.addToCalendar}
                    </a>
                  )}
                </InfoRow>
              )}
              {place && (
                <InfoRow icon={<MapPin className="size-5" />} label={isJanazah ? d.masjid : d.location}>
                  <p dir="auto" className="text-xl font-semibold leading-snug sm:text-2xl">{a.location}</p>
                  {a.location_detail && <p dir="auto" className="mt-1 text-muted">{a.location_detail}</p>}
                  <a href={directions!} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                    <Navigation className="size-4" /> {d.directions}
                  </a>
                </InfoRow>
              )}
              {a.secondary_location && (
                <InfoRow icon={<Hourglass className="size-5" />} label={d.burial}>
                  <p dir="auto" className="text-lg font-semibold">{a.secondary_location}</p>
                  <a href={mapsUrl(a.secondary_location)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
                    <Navigation className="size-4" /> {d.directions}
                  </a>
                </InfoRow>
              )}
              {a.contact && (
                <InfoRow icon={<Phone className="size-5" />} label={d.contact}>
                  <p dir="auto" className="whitespace-pre-line text-lg font-semibold">
                    <PhoneLinks text={a.contact} />
                  </p>
                </InfoRow>
              )}
            </div>

            {/* actions (the phone gets a sticky bar instead) */}
            {!archived && (
              <div className="hidden grid-cols-2 gap-3 border-t border-linen bg-sand/50 p-5 lg:grid">
                {directions && (
                  <a href={directions} target="_blank" rel="noreferrer" className="btn-primary">
                    <Navigation className="size-4" /> {d.directions}
                  </a>
                )}
                {calendar && (
                  <a href={calendar} className="btn-ghost">
                    <CalendarPlus className="size-4" /> {d.addToCalendar}
                  </a>
                )}
                <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-ghost">
                  <MessageCircle className="size-4" /> {d.shareWhatsapp}
                </a>
                <ShareButton title={isJanazah ? d.metaJanazah(a.person_name) : d.metaSick(a.person_name)} text={shareText} url={url} className={directions && calendar ? "btn-ghost" : "btn-ghost col-span-2"} />
              </div>
            )}
          </section>

          {a.details && (
            <section className="card p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Info className="size-5 text-gold-deep" /> {d.sameAsAbove}
              </h2>
              <p dir="auto" className="mt-4 whitespace-pre-line leading-relaxed text-ink/85">{a.details}</p>
            </section>
          )}

          {/* ── janazah: the two qirats as a journey ── */}
          {isJanazah && !archived && (
            <section className="relative overflow-hidden rounded-3xl bg-pine p-6 text-sand shadow-lift sm:p-8">
              <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
              <div className="relative">
                <h2 className="text-2xl font-medium sm:text-3xl">{d.journeyTitle}</h2>
                <p className="mt-2 max-w-lg text-sand/85">{d.journeyBody}</p>
                <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                  <JourneyStep n={1} title={d.journeyPray} where={a.location} when={when ? `${when.date} · ${when.time}` : a.event_note} qirat={d.qirat} />
                  <JourneyStep n={2} title={d.journeyBury} where={a.secondary_location} qirat={d.qirat} />
                </ol>
              </div>
            </section>
          )}

          {/* ── quick guide ── */}
          {!archived &&
            (isJanazah ? (
              <section className="card p-6 sm:p-8">
                <h2 className="text-xl font-semibold">{d.newToJanazah}</h2>
                <p className="mt-1 text-muted">{d.newToJanazahBody}</p>
                <ol className="mt-5 space-y-4">
                  {getJanazahSteps(lang).map((s, i) => (
                    <li key={s.title} className="flex gap-4">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold font-display font-semibold text-ink">{i + 1}</span>
                      <span>
                        <span className="block font-semibold">{s.title}</span>
                        <span className="block text-sm leading-relaxed text-muted">{s.body}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <GuideLink href={l("/guidance") + "#janazah"} label={d.fullGuide} />
              </section>
            ) : (
              <section className="card p-6 sm:p-8">
                <h2 className="text-xl font-semibold">{d.beforeYouVisit}</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {getVisitingEtiquette(lang).slice(0, 4).map((e) => (
                    <div key={e.title} className="rounded-2xl bg-sand/70 p-4">
                      <p className="font-semibold">{e.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{e.body}</p>
                    </div>
                  ))}
                </div>
                <GuideLink href={l("/guidance") + "#sick"} label={d.fullGuide} />
              </section>
            ))}
        </div>

        {/* ── sidebar: du‘as and the virtue ── */}
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:mt-24 lg:self-start">
          <section className="relative overflow-hidden rounded-3xl bg-ink p-6 text-sand shadow-lift sm:p-8">
            <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
            <div className="relative">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold-light">{d.duasTitle}</h2>
              {(isJanazah ? [duas[3], duas[2]] : [duas[0], duas[1]]).map((dua, i) => (
                <div key={dua.title}>
                  {i > 0 && <Divider className="my-6 w-28 text-gold-light/70" />}
                  <DuaBlock dua={dua} first={i === 0} />
                </div>
              ))}
            </div>
          </section>

          <NarrationCard n={narration(isJanazah ? "two-qirats" : "seventy-thousand-angels")} lang={lang} />

          <section className="rounded-3xl border border-linen bg-mint/50 p-6">
            <p className="flex items-center gap-2 font-semibold">
              <Bell className="size-5 text-emerald" /> {d.showUp}
            </p>
            <p className="mt-1 text-sm text-muted">{d.showUpBody}</p>
            <Link href={l("/subscribe")} className="btn-primary mt-4 w-full">
              {d.getAlertsLike}
            </Link>
          </section>
        </aside>
      </div>

      {/* ── phone: sticky actions ── */}
      {!archived && (
        <nav
          aria-label={d.share}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-linen bg-sand/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg lg:hidden"
        >
          <div className="mx-auto flex max-w-md gap-2">
            {directions && (
              <a href={directions} target="_blank" rel="noreferrer" className="btn-primary flex-1 whitespace-nowrap px-3">
                <Navigation className="size-4" /> {d.directionsShort}
              </a>
            )}
            {calendar && (
              <a href={calendar} className="btn-ghost whitespace-nowrap px-4" aria-label={d.addToCalendar}>
                <CalendarPlus className="size-4" /> <span className="max-[379px]:hidden">{d.calendarShort}</span>
              </a>
            )}
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn whitespace-nowrap px-4 bg-[#16733e] text-white shadow-soft hover:bg-[#125f33]" aria-label={d.shareWhatsapp}>
              <MessageCircle className="size-4" /> <span className="max-[379px]:hidden">{d.whatsapp}</span>
            </a>
          </div>
        </nav>
      )}
    </article>
  );
}

function TimingChip({
  timing,
  label,
  dark,
}: {
  timing: NonNullable<ReturnType<typeof eventTiming>>;
  label: string;
  dark: boolean;
}) {
  if (timing.state === "past") return null;
  const live = timing.state === "now" || timing.state === "soon";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        live ? "bg-gold text-ink" : dark ? "bg-white/10 text-sand" : "bg-white/70 text-ink"
      }`}
    >
      {live && (
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ink/50" />
          <span className="relative inline-flex size-2 rounded-full bg-ink" />
        </span>
      )}
      {timing.state === "now" ? label : timing.label}
    </span>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 p-5 sm:p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint text-emerald">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

function JourneyStep({ n, title, where, when, qirat }: { n: number; title: string; where?: string | null; when?: string | null; qirat: string }) {
  return (
    <li className="relative rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-gold font-display text-lg font-semibold text-ink">{n}</span>
        <span className="rounded-full border border-gold-light/40 px-2.5 py-0.5 text-xs font-semibold text-gold-light">+ {qirat}</span>
      </div>
      <p className="mt-3 text-lg font-semibold">{title}</p>
      {where && <p dir="auto" className="mt-1 text-sm text-sand/85">{where}</p>}
      {when && <p className="text-sm text-sand/75">{when}</p>}
    </li>
  );
}

function DuaBlock({ dua, first }: { dua: Dua; first: boolean }) {
  return (
    <div className={first ? "mt-4" : ""}>
      <p className="text-xs font-semibold text-gold-light">{dua.title}</p>
      <p lang="ar" className={`arabic mt-3 text-sand ${first ? "text-[1.7rem]" : "text-2xl"}`} style={{ lineHeight: 2 }}>
        {dua.arabic}
      </p>
      {dua.transliteration && <p className="mt-2 text-sm italic text-sand/80">{dua.transliteration}</p>}
      {dua.meaning && <p className="mt-2 text-sm text-sand/90">{dua.meaning}</p>}
      <p className="mt-2 text-xs text-sand/75">{dua.source}</p>
    </div>
  );
}

function GuideLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-emerald transition-all hover:gap-2.5">
      {label} <ArrowRight className="size-4 rtl:rotate-180" />
    </Link>
  );
}

/** Turns North American phone numbers in free text into tap-to-call links. */
function PhoneLinks({ text }: { text: string }) {
  const re = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g;
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    parts.push(text.slice(last, i));
    const digits = m[0].replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    parts.push(
      <a key={i} href={`tel:+1${digits}`} dir="ltr" className="inline-flex items-center gap-1 text-emerald underline decoration-emerald/30 underline-offset-4 hover:decoration-emerald">
        {m[0]}
      </a>,
    );
    last = i + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}
