import type { Metadata } from "next";
import { BellRing, Lock, MessageCircleOff } from "lucide-react";
import { PhoneFlow } from "@/components/phone-flow";
import { PhoneArt } from "@/components/art";

export const metadata: Metadata = {
  title: "Get text alerts",
  description: "Subscribe to receive a text when a janazah is announced or a community member is sick.",
};

export default function SubscribePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pattern-bg absolute inset-x-0 top-0 h-[420px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-20">
        <div className="lg:pt-6">
          <span className="eyebrow">Text alerts</span>
          <h1 className="mt-3 text-4xl font-medium leading-tight sm:text-5xl">Be there when it matters most</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
            Get a short text when someone in our community is sick or has passed away — with the time, place and
            everything you need to show up.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: BellRing, title: "Only when it matters", body: "No marketing, no spam — just janazah and sick-visit alerts." },
              { icon: Lock, title: "Your number stays private", body: "Used only for these alerts. Never shared or sold." },
              { icon: MessageCircleOff, title: "Leave anytime", body: "Reply STOP to any message, or unsubscribe online." },
            ].map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald shadow-soft">
                  <f.icon className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold">{f.title}</span>
                  <span className="block text-sm text-muted">{f.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-10 hidden max-w-[260px] lg:block">
            <PhoneArt className="w-full drop-shadow-xl" />
          </div>
        </div>
        <div>
          <PhoneFlow mode="subscribe" />
        </div>
      </div>
    </div>
  );
}
