import type { Metadata } from "next";
import { HandHeart, Moon, HeartPulse, Smartphone } from "lucide-react";
import { DonateForm } from "@/components/donate-form";
import { SeedArt, Divider } from "@/components/art";
import { paypal, site } from "@/lib/config";

export const metadata: Metadata = {
  title: "Donate",
  description: "Support janazah costs for families in need, care for the sick, and the community alert service.",
};

export default function DonatePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-parchment/70">
        <div className="pattern-bg absolute inset-0 opacity-70" />
        <div className="container-x relative grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-20">
          <div className="lg:pt-4">
            <span className="eyebrow">Sadaqah</span>
            <h1 className="mt-3 text-4xl font-medium leading-tight sm:text-5xl">
              Your gift reaches families in their hardest hours
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
              When a loved one is in hospital or has returned to Allah, families need more than words. Your donation
              turns care into action.
            </p>

            <div className="mt-8 flex items-center gap-6">
              <SeedArt id="donate-seed" className="w-36 shrink-0 drop-shadow-xl sm:w-44" />
              <figure>
                <blockquote className="font-display text-lg italic leading-relaxed text-ink/85">
                  “…like a seed which grows seven ears; in each ear are a hundred grains. And Allah multiplies for
                  whom He wills.”
                </blockquote>
                <figcaption className="mt-2 text-sm text-gold">Qur’an 2:261</figcaption>
              </figure>
            </div>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Moon, title: "Janazah support", body: "Helping families in need with funeral and burial costs." },
                { icon: HeartPulse, title: "Care for the sick", body: "Meals, rides to appointments and visits." },
                { icon: Smartphone, title: "Community alerts", body: "Keeping text alerts free for every subscriber." },
                { icon: HandHeart, title: "Sadaqah jariyah", body: "Reward that continues as long as the good continues." },
              ].map((f) => (
                <li key={f.title} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald shadow-soft">
                    <f.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{f.title}</span>
                    <span className="block text-sm text-muted">{f.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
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

      <section className="container-x py-16 text-center sm:py-20">
        <Divider className="mx-auto w-48 text-gold" />
        <blockquote className="mx-auto mt-8 max-w-2xl font-display text-2xl leading-snug sm:text-3xl">
          “When a person dies, his deeds come to an end except for three: ongoing charity, knowledge that is benefited
          from, and a righteous child who prays for him.”
        </blockquote>
        <p className="mt-5 text-sm text-gold">Sahih Muslim 1631</p>
      </section>
    </div>
  );
}
