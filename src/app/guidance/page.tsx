import type { Metadata } from "next";
import Link from "next/link";
import { Bell, HeartHandshake } from "lucide-react";
import { ArchEdge, Divider, JanazahArt, SickVisitArt } from "@/components/art";
import { Reveal } from "@/components/reveal";
import { getDuas, getJanazahSteps, getVisitingEtiquette, narrations, sectionTitlesAr, type Dua } from "@/lib/content";
import { NarrationCard } from "@/components/narration-card";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.guidance.metaTitle, description: t.guidance.metaDescription };
}

export default async function GuidancePage() {
  const { lang, t } = await getI18n();
  const g = t.guidance;
  const l = (path: string) => localePath(lang, path);
  const ar = lang === "ar";
  const sick = narrations.filter((n) => n.theme === "sick");
  const janazah = narrations.filter((n) => n.theme === "janazah");
  const duas = getDuas(lang);

  return (
    <div>
      {/* intro */}
      <section className="relative overflow-hidden bg-parchment/70">
        <div className="pattern-bg absolute inset-0 opacity-70" />
        <div className="container-x relative py-16 text-center sm:py-24">
          <span className="eyebrow">{g.eyebrow}</span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-medium leading-tight sm:text-6xl">{g.title}</h1>
          <Divider className="mx-auto mt-8 w-48 text-gold" />
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted">{g.intro}</p>
          <nav className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#sick" className="btn-ghost">{g.navSick}</a>
            <a href="#janazah" className="btn-ghost">{g.navJanazah}</a>
          </nav>
        </div>
      </section>

      {/* visiting the sick */}
      <section id="sick" className="scroll-mt-20">
        <div className="container-x py-20 sm:py-28">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div className="lg:sticky lg:top-28">
              <SickVisitArt id="g-sick" className="mx-auto w-full max-w-sm drop-shadow-xl" />
            </div>
            <div>
              <span className="eyebrow">{g.sickEyebrow}</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-5xl">{ar ? sectionTitlesAr.sick : g.sickTitle}</h2>
              {!ar && (
                <p lang="ar" dir="rtl" className="arabic mt-2 text-left text-2xl text-gold-deep sm:text-3xl">{sectionTitlesAr.sick}</p>
              )}
              <div className="mt-8 space-y-5">
                {sick.map((n) => (
                  <NarrationCard key={n.id} n={n} lang={lang} size={n.kind === "quran" ? "lg" : "md"} />
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">{g.etiquetteTitle}</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {getVisitingEtiquette(lang).map((e, i) => (
                  <div key={e.title} className="rounded-3xl border border-linen bg-white p-5">
                    <span className="font-display text-3xl text-gold-deep/85">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 font-semibold">{e.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{e.body}</p>
                  </div>
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">{g.whatToSay}</h3>
              <div className="mt-6 grid gap-4">
                {duas.slice(0, 2).map((d) => (
                  <DuaCard key={d.title} dua={d} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* janazah */}
      <ArchEdge className="text-ink" id="arch-janazah" />
      <section id="janazah" className="relative scroll-mt-16 overflow-hidden bg-ink text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-20 sm:py-28">
          <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              <span className="eyebrow text-gold-light">{g.janazahEyebrow}</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-5xl">{ar ? sectionTitlesAr.janazah : g.janazahTitle}</h2>
              {!ar && (
                <p lang="ar" dir="rtl" className="arabic mt-2 text-left text-2xl text-gold-light sm:text-3xl">{sectionTitlesAr.janazah}</p>
              )}
              <div className="mt-8 space-y-5">
                {janazah.map((n) => (
                  <NarrationCard key={n.id} n={n} lang={lang} tone="glass" />
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">{g.howToPray}</h3>
              <p className="mt-2 text-sand/85">{g.howToPrayIntro}</p>
              <Reveal>
              <ol className="mt-8 grid gap-4 sm:grid-cols-2">
                {getJanazahSteps(lang).map((s, i) => (
                  <li key={s.title} className="relative rounded-3xl border border-white/10 bg-white/5 p-6">
                    <span className="grid size-10 place-items-center rounded-full bg-gold font-display text-lg font-semibold text-ink">
                      {i + 1}
                    </span>
                    <p className="mt-4 font-semibold text-gold-light">{s.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-sand/80">{s.body}</p>
                  </li>
                ))}
              </ol>
              </Reveal>

              <h3 className="mt-14 text-2xl font-semibold">{g.tipsTitle}</h3>
              <ul className="mt-5 space-y-3 text-sand/80">
                {g.tips.map((tip) => (
                  <li key={tip} className="flex gap-3">
                    <span className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold-light" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6 lg:sticky lg:top-28">
              <JanazahArt id="g-janazah" className="mx-auto w-full max-w-sm drop-shadow-2xl" />
              <DuaCard dua={duas[2]} dark />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-20 text-center sm:py-24">
        <h2 className="mx-auto max-w-2xl text-3xl font-medium sm:text-4xl">{g.ctaTitle}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{g.ctaBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={l("/subscribe")} className="btn-primary px-6 py-3.5 text-base">
            <Bell className="size-5" /> {t.common.getTextAlerts}
          </Link>
          <Link href={l("/donate")} className="btn-gold px-6 py-3.5 text-base">
            <HeartHandshake className="size-5" /> {g.ctaDonate}
          </Link>
        </div>
      </section>
    </div>
  );
}

function DuaCard({ dua, dark }: { dua: Dua; dark?: boolean }) {
  return (
    <div className={`rounded-3xl p-6 sm:p-7 ${dark ? "bg-sand text-ink" : "bg-pine text-sand"}`}>
      <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${dark ? "text-gold-deep" : "text-gold-light"}`}>{dua.title}</p>
      <p lang="ar" className="arabic mt-4 text-3xl">{dua.arabic}</p>
      {dua.transliteration && <p className={`mt-3 italic ${dark ? "text-ink/70" : "text-sand/80"}`}>{dua.transliteration}</p>}
      {dua.meaning && <p className="mt-2">“{dua.meaning}”</p>}
      <p className={`mt-3 text-xs ${dark ? "text-muted" : "text-sand/75"}`}>{dua.source}</p>
    </div>
  );
}
