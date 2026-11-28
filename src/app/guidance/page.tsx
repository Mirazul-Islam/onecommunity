import type { Metadata } from "next";
import Link from "next/link";
import { Bell, HeartHandshake } from "lucide-react";
import { Divider, JanazahArt, SickVisitArt } from "@/components/art";
import { duas, janazahSteps, narrations, visitingEtiquette } from "@/lib/content";

export const metadata: Metadata = {
  title: "Why it matters — visiting the sick & janazah",
  description:
    "The virtues of visiting the sick and attending the janazah prayer in Islam, with etiquette, du‘as and a step-by-step guide to the funeral prayer.",
};

export default function GuidancePage() {
  const sick = narrations.filter((n) => n.theme === "sick");
  const janazah = narrations.filter((n) => n.theme === "janazah");

  return (
    <div>
      {/* intro */}
      <section className="relative overflow-hidden bg-parchment/70">
        <div className="pattern-bg absolute inset-0 opacity-70" />
        <div className="container-x relative py-16 text-center sm:py-24">
          <span className="eyebrow">Why it matters</span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-medium leading-tight sm:text-6xl">
            The bedside and the janazah are where a community shows its heart
          </h1>
          <Divider className="mx-auto mt-8 w-48 text-gold" />
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted">
            The Prophet ﷺ counted visiting the sick and following the funeral among the rights every Muslim has upon
            another. They cost little — an hour, a drive, a du‘a — and Allah has attached to them some of the greatest
            rewards.
          </p>
          <nav className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#sick" className="btn-ghost">Visiting the sick</a>
            <a href="#janazah" className="btn-ghost">The janazah prayer</a>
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
              <span className="eyebrow">ʿIyādat al-marīḍ</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-5xl">Visiting the sick</h2>
              <div className="mt-8 space-y-5">
                {sick.map((n) => (
                  <figure key={n.source} className="card p-6 sm:p-7">
                    <blockquote className="font-display text-lg leading-relaxed">“{n.text}”</blockquote>
                    <figcaption className="mt-3 text-sm text-gold">{n.source}</figcaption>
                  </figure>
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">Etiquette of the visit</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {visitingEtiquette.map((e, i) => (
                  <div key={e.title} className="rounded-3xl border border-linen bg-white p-5">
                    <span className="font-display text-3xl text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 font-semibold">{e.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{e.body}</p>
                  </div>
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">What to say</h3>
              <div className="mt-6 grid gap-4">
                {duas.slice(0, 2).map((d) => (
                  <DuaCard key={d.title} {...d} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* janazah */}
      <section id="janazah" className="relative scroll-mt-16 overflow-hidden bg-ink text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-20 sm:py-28">
          <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              <span className="eyebrow text-gold-light">Ṣalāt al-janāzah</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-5xl">Attending the janazah</h2>
              <div className="mt-8 space-y-5">
                {janazah.map((n) => (
                  <figure key={n.source} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-7">
                    <blockquote className="font-display text-lg leading-relaxed">“{n.text}”</blockquote>
                    <figcaption className="mt-3 text-sm text-gold-light">{n.source}</figcaption>
                  </figure>
                ))}
              </div>

              <h3 className="mt-14 text-2xl font-semibold">How to pray janazah</h3>
              <p className="mt-2 text-sand/70">
                Performed standing, with no rukuʿ or sujud. Follow the imam — four takbirs, then salam.
              </p>
              <ol className="mt-8 grid gap-4 sm:grid-cols-2">
                {janazahSteps.map((s, i) => (
                  <li key={s.title} className="relative rounded-3xl border border-white/10 bg-white/5 p-6">
                    <span className="grid size-10 place-items-center rounded-full bg-gold font-display text-lg font-semibold text-ink">
                      {i + 1}
                    </span>
                    <p className="mt-4 font-semibold text-gold-light">{s.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-sand/80">{s.body}</p>
                  </li>
                ))}
              </ol>

              <h3 className="mt-14 text-2xl font-semibold">Practical tips</h3>
              <ul className="mt-5 space-y-3 text-sand/80">
                {[
                  "Arrive before the prayer time; janazah is usually held right after a fard prayer.",
                  "Bring wudu with you — you’ll pray soon after arriving.",
                  "If you can, follow the procession to the cemetery for the second qirat.",
                  "Offer the family short, sincere condolences: “May Allah forgive them and grant you patience.”",
                  "Ask how you can help — preparing food for the grieving family is a sunnah of the Prophet ﷺ.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold-light" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6 lg:sticky lg:top-28">
              <JanazahArt id="g-janazah" className="mx-auto w-full max-w-sm drop-shadow-2xl" />
              <DuaCard {...duas[2]} dark />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-20 text-center sm:py-24">
        <h2 className="mx-auto max-w-2xl text-3xl font-medium sm:text-4xl">Don’t miss the next chance to show up</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
          We’ll text you only when a member of our community is sick or a janazah is announced.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/subscribe" className="btn-primary px-6 py-3.5 text-base">
            <Bell className="size-5" /> Get text alerts
          </Link>
          <Link href="/donate" className="btn-gold px-6 py-3.5 text-base">
            <HeartHandshake className="size-5" /> Support the community
          </Link>
        </div>
      </section>
    </div>
  );
}

function DuaCard({
  title,
  arabic,
  transliteration,
  meaning,
  source,
  dark,
}: {
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  source: string;
  dark?: boolean;
}) {
  return (
    <div className={`rounded-3xl p-6 sm:p-7 ${dark ? "bg-sand text-ink" : "bg-pine text-sand"}`}>
      <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${dark ? "text-gold" : "text-gold-light"}`}>{title}</p>
      <p lang="ar" className="arabic mt-4 text-3xl">{arabic}</p>
      <p className={`mt-3 italic ${dark ? "text-ink/70" : "text-sand/80"}`}>{transliteration}</p>
      <p className="mt-2">“{meaning}”</p>
      <p className={`mt-3 text-xs ${dark ? "text-muted" : "text-sand/50"}`}>{source}</p>
    </div>
  );
}
