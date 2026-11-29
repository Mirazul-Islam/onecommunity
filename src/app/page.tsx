import Link from "next/link";
import { ArrowRight, Bell, BellRing, Check, HeartHandshake, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { HeroScene, JanazahArt, Lantern, PhoneArt, SeedArt, SickVisitArt, Divider } from "@/components/art";
import { AnnouncementCard } from "@/components/announcement-card";
import { listAnnouncements, orFallback, subscriberStats } from "@/lib/data";
import { narrations } from "@/lib/content";
import { site } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [active, stats] = await Promise.all([
    orFallback(listAnnouncements({ status: "active", limit: 6 }), []),
    orFallback(subscriberStats(), { total: 0, janazah: 0, sick: 0 }),
  ]);
  const rights = narrations.find((n) => n.theme === "both")!;

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate overflow-hidden bg-ink text-sand">
        <HeroScene id="hero-lg" className="absolute inset-0 -z-10 hidden h-full w-full lg:block" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent max-lg:hidden" />
        <Lantern id="lantern-a" className="animate-float absolute right-[8%] top-0 hidden w-12 lg:block" />
        <Lantern
          id="lantern-b"
          className="animate-float absolute right-[22%] top-0 hidden h-40 w-10 lg:block"
        />

        <div className="container-x relative pb-14 pt-14 sm:pt-20 lg:min-h-[640px] lg:pb-48 lg:pt-24">
          <div className="max-w-2xl animate-rise">
            <span className="eyebrow text-gold-light">
              <span className="h-px w-8 bg-gold-light/60" /> {site.city}
            </span>
            <h1 className="mt-5 text-4xl font-medium leading-[1.08] sm:text-5xl lg:text-6xl">
              No one in our community should face <em className="text-gold-light">illness</em> or{" "}
              <em className="text-gold-light">loss</em> alone.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand/80 sm:text-lg">
              Subscribe with your phone number and we’ll text you when a brother or sister is sick, or when a janazah
              is announced — so you can visit, pray, and stand beside their family.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/subscribe" className="btn-gold px-6 py-3.5 text-base">
                <Bell className="size-5" /> Get text alerts
              </Link>
              <Link href="/donate" className="btn-light px-6 py-3.5 text-base">
                <HeartHandshake className="size-5" /> Donate
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-sand/70">
              {["Free to join", "Only when it matters", "Reply STOP anytime"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="size-4 text-gold-light" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <HeroScene id="hero-sm" className="block h-64 w-full sm:h-80 lg:hidden" />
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
                Current announcements
              </span>
              <h2 className="mt-3 text-3xl font-medium sm:text-4xl">Who needs us right now</h2>
            </div>
            <Link href="/announcements" className="btn-ghost">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>

          {active.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {active.map((a) => (
                <AnnouncementCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <div className="card pattern-bg mt-10 flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-mint text-emerald">
                <ShieldCheck className="size-7" />
              </span>
              <h3 className="mt-5 text-2xl font-medium">Alhamdulillah — nothing to report right now</h3>
              <p className="mt-2 max-w-md text-muted">
                When someone in our community is unwell or passes away, it will appear here and subscribers will be
                notified by text.
              </p>
              <Link href="/subscribe" className="btn-primary mt-6">
                <BellRing className="size-4" /> Make sure you’re notified
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ───────────── Two pillars ───────────── */}
      <section className="relative overflow-hidden bg-parchment/60">
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="container-x relative space-y-20 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Why it matters</span>
            <h2 className="mt-3 text-3xl font-medium sm:text-5xl">Two small acts. Rewards like mountains.</h2>
            <Divider className="mx-auto mt-6 w-48 text-gold" />
          </div>

          <Pillar
            art={<SickVisitArt className="w-full drop-shadow-xl" />}
            eyebrow="ʿIyādat al-marīḍ · Visiting the sick"
            title="In the gardens of Paradise, until you return"
            quote={narrations[0]}
            points={[
              "Seventy thousand angels pray for the one who visits — morning until evening.",
              "Allah says: “Had you visited him, you would have found Me with him.”",
              "A short visit, a call, or a du‘a can lift a heart through its hardest days.",
            ]}
            href="/guidance#sick"
          />

          <Pillar
            reverse
            art={<JanazahArt className="w-full drop-shadow-xl" />}
            eyebrow="Ṣalāt al-janāzah · The funeral prayer"
            title="Two qirats — each like a great mountain"
            quote={narrations[3]}
            points={[
              "When forty believers pray over a Muslim, Allah accepts their intercession.",
              "Your presence comforts a grieving family more than words ever can.",
              "Following the janazah is a right your brother or sister has upon you.",
            ]}
            href="/guidance#janazah"
          />
        </div>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="mx-auto w-full max-w-sm">
            <PhoneArt className="w-full drop-shadow-xl" />
          </div>
          <div>
            <span className="eyebrow">How it works</span>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">A simple text, at the moment it matters</h2>
            <ol className="mt-10 space-y-8">
              {[
                {
                  icon: MessageSquareText,
                  title: "Subscribe with your phone",
                  body: "Enter your number and confirm with a one-time code. Choose janazah alerts, sick-visit alerts, or both.",
                },
                {
                  icon: Users,
                  title: "Our volunteers post the news",
                  body: "When a family reaches out, a community admin shares the details — time, masjid, hospital and visiting hours.",
                },
                {
                  icon: BellRing,
                  title: "You get a text and can show up",
                  body: "Every message links to a page with directions, a calendar invite and the du‘as to say.",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-5">
                  <div className="relative flex flex-col items-center">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pine text-gold-light shadow-soft">
                      <step.icon className="size-5" />
                    </span>
                    {i < 2 && <span className="mt-2 w-px flex-1 bg-linen" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold">Step {i + 1}</p>
                    <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/subscribe" className="btn-primary px-6 py-3.5 text-base">
                <Bell className="size-5" /> Subscribe now
              </Link>
              {stats.total > 0 && (
                <p className="text-sm text-muted">
                  Join <strong className="text-ink">{stats.total.toLocaleString()}</strong> community members
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Quote band ───────────── */}
      <section className="relative overflow-hidden bg-pine text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-20 text-center sm:py-24">
          <Divider className="mx-auto w-48 text-gold-light" />
          <blockquote className="mx-auto mt-8 max-w-3xl font-display text-2xl leading-snug sm:text-3xl">
            “{rights.text}”
          </blockquote>
          <p className="mt-6 text-sm tracking-wide text-gold-light">— Prophet Muhammad ﷺ · {rights.source}</p>
        </div>
      </section>

      {/* ───────────── Donate CTA ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pattern-bg absolute inset-0 opacity-40" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="eyebrow">Sadaqah</span>
              <h2 className="mt-3 text-3xl font-medium sm:text-4xl">Help us care for families in their hardest hours</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                Your donation supports janazah and burial costs for families in need, meals and rides for the sick,
                and keeping this alert service running.
              </p>
              <figure className="mt-6 border-l-2 border-gold pl-5">
                <blockquote className="font-display text-lg italic text-ink/85">
                  “The example of those who spend their wealth in the way of Allah is like a seed which grows seven
                  ears; in each ear are a hundred grains.”
                </blockquote>
                <figcaption className="mt-2 text-sm text-muted">Qur’an 2:261</figcaption>
              </figure>
              <Link href="/donate" className="btn-gold mt-8 px-6 py-3.5 text-base">
                <HeartHandshake className="size-5" /> Donate with PayPal
              </Link>
            </div>
            <div className="mx-auto w-full max-w-xs">
              <SeedArt className="w-full drop-shadow-xl" />
            </div>
          </div>
        </div>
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
  reverse,
}: {
  art: React.ReactNode;
  eyebrow: string;
  title: string;
  quote: { text: string; source: string };
  points: string[];
  href: string;
  reverse?: boolean;
}) {
  return (
    <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div className="mx-auto w-full max-w-sm">{art}</div>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="mt-3 text-3xl font-medium leading-tight sm:text-4xl">{title}</h3>
        <figure className="mt-6 rounded-3xl bg-white/80 p-6 shadow-soft">
          <blockquote className="font-display text-lg leading-relaxed text-ink/90">“{quote.text}”</blockquote>
          <figcaption className="mt-3 text-sm text-gold">{quote.source}</figcaption>
        </figure>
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
          Learn the etiquette <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
