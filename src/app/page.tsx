import Link from "next/link";
import { ArrowRight, Bell, BellRing, Check, HeartHandshake, MessageSquarePlus, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { ArchEdge, HeroScene, JanazahArt, Lantern, SeedArt, SickVisitArt, Divider } from "@/components/art";
import { AlertStack, PhoneThread } from "@/components/alert-preview";
import { Reveal } from "@/components/reveal";
import { AnnouncementCard } from "@/components/announcement-card";
import { listAnnouncements, orFallback, subscriberStats } from "@/lib/data";
import { narration, type Narration } from "@/lib/content";
import { NarrationCard } from "@/components/narration-card";
import { getI18n } from "@/lib/i18n-server";
import { localePath, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [active, stats] = await Promise.all([
    orFallback(listAnnouncements({ status: "active", limit: 6 }), []),
    orFallback(subscriberStats(), { total: 0, janazah: 0, sick: 0 }),
  ]);
  const rights = narration("five-rights");
  const seed = narration("quran-2-261");
  const { lang, t } = await getI18n();
  const h = t.home;
  const l = (path: string) => localePath(lang, path);
  const ar = lang === "ar";

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate overflow-hidden bg-ink text-sand">
        <HeroScene id="hero-lg" className="absolute inset-0 -z-10 hidden h-full w-full lg:block rtl:-scale-x-100" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/10 max-lg:hidden rtl:bg-gradient-to-l" />
        <Lantern id="lantern-a" className="animate-float absolute end-[8%] top-0 hidden w-12 lg:block" />
        <Lantern
          id="lantern-b"
          className="animate-float absolute end-[22%] top-0 hidden h-40 w-10 lg:block"
        />

        <div className="container-x relative pb-14 pt-14 sm:pt-20 lg:min-h-[640px] lg:pb-48 lg:pt-24">
          <div className="max-w-2xl animate-rise">
            <span className="eyebrow text-gold-light">
              <span className="h-px w-8 bg-gold-light/60" /> {t.common.city}
            </span>
            <h1 className="mt-5 text-4xl font-medium leading-[1.08] sm:text-5xl lg:text-6xl">
              {h.heroBefore}
              <em className="text-gold-light">{h.illness}</em>
              {h.or}
              <em className="text-gold-light">{h.loss}</em>
              {h.heroAfter}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand/90 sm:text-lg">
              {h.heroBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={l("/subscribe")} className="btn-gold px-6 py-3.5 text-base">
                <Bell className="size-5" /> {t.common.getTextAlerts}
              </Link>
              <Link href={l("/donate")} className="btn-light px-6 py-3.5 text-base">
                <HeartHandshake className="size-5" /> {t.common.donate}
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-sand/90">
              {h.badges.map((b) => (
                <li key={b} className="flex items-center gap-1.5">
                  <Check className="size-4 text-gold-light" /> {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pointer-events-none absolute end-[5%] top-[30%] hidden w-[300px] lg:block xl:end-[7%] xl:w-[320px]">
          <AlertStack lang={lang} className="animate-float" />
        </div>
        <div className="relative lg:hidden">
          <HeroScene id="hero-sm" className="block h-72 w-full sm:h-80 rtl:-scale-x-100" />
          <div className="pointer-events-none absolute inset-x-4 top-4">
            <AlertStack lang={lang} compact className="mx-auto max-w-[340px]" />
          </div>
        </div>
      </section>

      {/* ───────────── Live announcements ───────────── */}
      <section className="relative">
        <div className="container-x py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-gold" />
                </span>
                {h.currentEyebrow}
              </span>
              <h2 className="mt-3 text-3xl font-medium sm:text-4xl">{h.currentTitle}</h2>
            </div>
            <Link href={l("/announcements")} className="btn-ghost">
              {h.viewAll} <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </div>

          {active.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {active.map((a) => (
                <AnnouncementCard key={a.id} a={a} lang={lang} />
              ))}
            </div>
          ) : (
            <div className="card pattern-bg mt-10 flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-mint text-emerald">
                <ShieldCheck className="size-7" />
              </span>
              <h3 className="mt-5 text-2xl font-medium">{h.emptyTitle}</h3>
              <p className="mt-2 max-w-md text-muted">{h.emptyBody}</p>
              <Link href={l("/subscribe")} className="btn-primary mt-6">
                <BellRing className="size-4" /> {h.emptyCta}
              </Link>
            </div>
          )}

          <Link
            href={l("/report")}
            className="group mt-8 flex flex-col gap-4 rounded-3xl border border-linen bg-white/70 p-5 transition hover:border-ink/20 hover:bg-white hover:shadow-soft sm:flex-row sm:items-center sm:p-6"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-parchment text-gold-deep">
              <MessageSquarePlus className="size-6" />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-semibold">{t.report.cta.title}</span>
              <span className="block text-sm text-muted">{t.report.cta.body}</span>
            </span>
            <span className="btn-ghost shrink-0 self-start sm:self-auto">
              {t.report.cta.button} <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* ───────────── Two pillars ───────────── */}
      <section className="relative overflow-hidden bg-parchment/60">
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="container-x relative space-y-20 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">{h.whyEyebrow}</span>
            <h2 className="mt-3 text-3xl font-medium sm:text-5xl">{h.whyTitle}</h2>
            <Divider className="mx-auto mt-6 w-48 text-gold" />
          </div>

          <Reveal>
          <Pillar
            art={<SickVisitArt className="w-full drop-shadow-xl" />}
            eyebrow={h.sickEyebrow}
            title={h.sickTitle}
            quote={narration("seventy-thousand-angels")}
            points={h.sickPoints}
            href={l("/guidance") + "#sick"}
            more={h.learnEtiquette}
            lang={lang}
          />
          </Reveal>

          <Reveal>
          <Pillar
            reverse
            art={<JanazahArt className="w-full drop-shadow-xl" />}
            eyebrow={h.janazahEyebrow}
            title={h.janazahTitle}
            quote={narration("two-qirats")}
            points={h.janazahPoints}
            href={l("/guidance") + "#janazah"}
            more={h.learnEtiquette}
            lang={lang}
          />
          </Reveal>
        </div>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section className="overflow-x-clip">
        <div className="container-x py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="order-last lg:order-none">
            <PhoneThread lang={lang} />
          </Reveal>
          <div>
            <span className="eyebrow">{h.howEyebrow}</span>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">{h.howTitle}</h2>
            <ol className="mt-10 space-y-8">
              {h.steps.map((s, i) => ({ ...s, icon: [MessageSquareText, Users, BellRing][i] })).map((step, i) => (
                <li key={step.title} className="flex gap-5">
                  <div className="relative flex flex-col items-center">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pine text-gold-light shadow-soft">
                      <step.icon className="size-5" />
                    </span>
                    {i < 2 && <span className="mt-2 w-px flex-1 bg-linen" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
                      {h.stepLabel} {i + 1}
                    </p>
                    <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href={l("/subscribe")} className="btn-primary px-6 py-3.5 text-base">
                <Bell className="size-5" /> {h.subscribeNow}
              </Link>
              {stats.total > 0 && (
                <p className="text-sm text-muted">{h.joinCount(stats.total.toLocaleString("en-CA"))}</p>
              )}
            </div>
          </div>
        </div>
      </div>
      </section>

            {/* ───────────── Quote band ───────────── */}
      <ArchEdge className="text-pine" id="arch-quote" />
      <section className="relative overflow-hidden bg-pine text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-20 text-center sm:py-24">
          <Divider className="mx-auto w-48 text-gold-light" />
          {ar ? (
            <blockquote lang="ar" className="arabic mx-auto mt-8 max-w-3xl text-3xl sm:text-4xl" style={{ lineHeight: 2 }}>
              {rights.arabic}
            </blockquote>
          ) : (
            <blockquote className="mx-auto mt-8 max-w-3xl font-display text-2xl leading-snug sm:text-3xl">
              “{rights.text}”
            </blockquote>
          )}
          <p className="mt-6 text-sm tracking-wide text-gold-light">
            — {t.common.prophet} · {ar ? rights.sourceAr : rights.source}
          </p>
        </div>
      </section>

      {/* ───────────── Donate CTA ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <Reveal className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pattern-bg absolute inset-0 opacity-40" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="eyebrow">{h.donateEyebrow}</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-4xl">{h.donateTitle}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{h.donateBody}</p>
              <figure className="mt-6 border-s-2 border-gold ps-5">
                {ar ? (
                  <blockquote lang="ar" className="arabic text-2xl text-pine" style={{ lineHeight: 2 }}>{seed.arabic}</blockquote>
                ) : (
                  <blockquote className="font-display text-lg italic text-ink/85">“{seed.text}”</blockquote>
                )}
                <figcaption className="mt-2 text-sm text-muted">{ar ? seed.sourceAr : seed.source}</figcaption>
              </figure>
              <Link href={l("/donate")} className="btn-gold mt-8 px-6 py-3.5 text-base">
                <HeartHandshake className="size-5" /> {h.donateCta}
              </Link>
            </div>
            <div className="mx-auto w-full max-w-xs">
              <SeedArt className="w-full drop-shadow-xl" />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function Pillar({
  art,
  eyebrow,
  title,
  quote,
  points,
  href,
  more,
  lang,
  reverse,
}: {
  art: React.ReactNode;
  eyebrow: string;
  title: string;
  quote: Narration;
  points: string[];
  href: string;
  more: string;
  lang: Lang;
  reverse?: boolean;
}) {
  return (
    <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div className="mx-auto w-full max-w-sm">{art}</div>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="mt-3 text-3xl font-medium leading-tight sm:text-4xl">{title}</h3>
        <NarrationCard n={quote} lang={lang} className="mt-6" />
        <ul className="mt-6 space-y-3">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-ink/80">
              <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-mint text-emerald">
                <Check className="size-3" />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <Link href={href} className="mt-7 inline-flex items-center gap-1.5 font-semibold text-emerald hover:gap-2.5 transition-all">
          {more} <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </div>
  );
}
