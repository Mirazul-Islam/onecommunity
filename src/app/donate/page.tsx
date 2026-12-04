import type { Metadata } from "next";
import { HandHeart, Moon, HeartPulse, Smartphone } from "lucide-react";
import { DonateForm } from "@/components/donate-form";
import { ArchEdge, SeedArt, Divider } from "@/components/art";
import { paypal, site } from "@/lib/config";
import { narration, sectionTitlesAr } from "@/lib/content";
import { NarrationCard } from "@/components/narration-card";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.donate.metaTitle, description: t.donate.metaDescription };
}

const ICONS = [Moon, HeartPulse, Smartphone, HandHeart];

export default async function DonatePage() {
  const { lang, t } = await getI18n();
  const p = t.donate;
  const ar = lang === "ar";
  const seed = narration("quran-2-261");
  const deeds = narration("three-deeds");

  return (
    <div>
      <section className="relative overflow-hidden bg-parchment/70">
        <div className="pattern-bg absolute inset-0 opacity-70" />
        <div className="container-x relative grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-20">
          <div className="lg:pt-4">
            <span className="eyebrow">{p.eyebrow}</span>
            <h1 className="mt-3 text-4xl font-medium leading-tight sm:text-5xl">{p.title}</h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{p.body}</p>

            <div className="mt-8 flex items-center gap-6">
              <SeedArt id="donate-seed" className="w-36 shrink-0 drop-shadow-xl sm:w-44" />
              <figure>
                {ar ? (
                  <blockquote lang="ar" className="arabic text-xl text-pine sm:text-2xl" style={{ lineHeight: 2 }}>
                    {seed.arabic}
                  </blockquote>
                ) : (
                  <blockquote className="font-display text-lg italic leading-relaxed text-ink/85">
                    “…like a seed which grows seven ears; in each ear are a hundred grains. And Allah multiplies for
                    whom He wills.”
                  </blockquote>
                )}
                <figcaption className="mt-2 text-sm text-gold-deep">{ar ? seed.sourceAr : "Qur’an 2:261"}</figcaption>
              </figure>
            </div>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {p.features.map((f, i) => {
                const Icon = ICONS[i];
                return (
                  <li key={f.title} className="flex gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald shadow-soft">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block font-semibold">{f.title}</span>
                      <span className="block text-sm text-muted">{f.body}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div id="donate-form" className="scroll-mt-24">
            <DonateForm
              siteName={site.name}
              siteUrl={site.url}
              hostedButtonId={paypal.hostedButtonId}
              business={paypal.business}
              currency={paypal.currency}
            />
          </div>
        </div>
      </section>

      <ArchEdge className="text-ink" id="arch-virtue" />
      <section className="relative overflow-hidden bg-ink text-sand">
        <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
        <div className="container-x relative py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow text-gold-light">{p.virtueEyebrow}</span>
            {ar ? (
              <h2 className="mt-3 text-3xl font-medium text-gold-light sm:text-4xl">{sectionTitlesAr.charity}</h2>
            ) : (
              <>
                <p lang="ar" dir="rtl" className="arabic mt-3 text-3xl text-gold-light sm:text-4xl">{sectionTitlesAr.charity}</p>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl">{p.virtueTitle}</h2>
              </>
            )}
            <Divider className="mx-auto mt-6 w-48 text-gold-light" />
          </div>
          <NarrationCard n={narration("quran-2-272")} lang={lang} tone="glass" size="lg" className="mx-auto mt-12 max-w-3xl" />
          <div className="mx-auto mt-6 grid max-w-3xl gap-6 md:grid-cols-2">
            <NarrationCard n={narration("half-a-date")} lang={lang} tone="glass" />
            <NarrationCard n={narration("charity-does-not-decrease")} lang={lang} tone="glass" />
          </div>
          <div className="mt-12 text-center">
            <a href="#donate-form" className="btn-gold px-6 py-3.5 text-base">{p.giveNow}</a>
          </div>
        </div>
      </section>

      <section className="container-x py-16 text-center sm:py-20">
        <Divider className="mx-auto w-48 text-gold" />
        {ar ? (
          <blockquote lang="ar" className="arabic mx-auto mt-8 max-w-2xl text-2xl sm:text-3xl" style={{ lineHeight: 2 }}>
            {deeds.arabic}
          </blockquote>
        ) : (
          <blockquote className="mx-auto mt-8 max-w-2xl font-display text-2xl leading-snug sm:text-3xl">“{deeds.text}”</blockquote>
        )}
        <p className="mt-5 text-sm text-gold-deep">{ar ? deeds.sourceAr : deeds.source}</p>
      </section>
    </div>
  );
}
