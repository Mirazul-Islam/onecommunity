import { ChevronRight, MapPin, Signal, Wifi, BatteryFull } from "lucide-react";
import { LogoMark } from "./art";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/config";

/**
 * A lock-screen style stack of two example alerts. Shows a first-time visitor exactly
 * what they are signing up for. Always labelled as an example.
 */
export function AlertStack({ lang, compact = false, className = "" }: { lang: Lang; compact?: boolean; className?: string }) {
  const t = getDict(lang);
  const p = t.preview;
  return (
    <div className={`relative ${className}`} aria-label={p.example} role="img">
      <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-sand/90 backdrop-blur">
        <span className="size-1.5 rounded-full bg-gold-light" /> {p.example}
      </span>
      <div className="relative">
        {/* a third notification peeking out underneath */}
        <div className="absolute inset-x-5 -bottom-2.5 h-8 rounded-b-[1.2rem] bg-white/35 backdrop-blur-xl" aria-hidden="true" />
        <div className="relative space-y-2">
          <Notification site={t.siteName} now={p.now} title={p.janazahTitle} body={p.janazahBody} />
          {!compact && <Notification site={t.siteName} now={p.earlier} title={p.sickTitle} body={p.sickBody} className="bg-white/80" />}
        </div>
      </div>
    </div>
  );
}

function Notification({ site, now, title, body, className = "bg-white/92" }: { site: string; now: string; title: string; body: string; className?: string }) {
  return (
    <div className={`relative rounded-[1.2rem] p-3.5 text-ink shadow-lift ring-1 ring-white/60 backdrop-blur-xl ${className}`}>
      <div className="flex items-center gap-2 text-[11px] text-ink/75">
        <span className="grid size-5 place-items-center rounded-md bg-pine text-gold-light">
          <LogoMark className="size-3.5" />
        </span>
        <span className="font-semibold uppercase tracking-wider">{site}</span>
        <span className="ms-auto">{now}</span>
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug">{title}</p>
      <p className="mt-0.5 text-sm leading-snug text-ink/80">{body}</p>
    </div>
  );
}

/** A phone showing the real shape of the text thread a subscriber receives. */
export function PhoneThread({ lang, className = "" }: { lang: Lang; className?: string }) {
  const t = getDict(lang);
  const p = t.preview;
  const host = site.url.replace(/^https?:\/\//, "");
  return (
    <div className={`relative mx-auto w-full max-w-[320px] ${className}`} role="img" aria-label={p.example}>
      {/* soft arch glow behind the phone */}
      <div className="absolute -inset-x-10 -top-6 bottom-10 -z-10 rounded-t-full bg-gradient-to-b from-mint to-transparent" aria-hidden="true" />
      <div className="rounded-[2.6rem] bg-ink p-2.5 shadow-lift ring-1 ring-black/5">
        <div className="relative overflow-hidden rounded-[2.1rem] bg-[#fbf8f2]">
          {/* status bar */}
          <div dir="ltr" className="flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold text-ink">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
            <span className="flex items-center gap-1">
              <Signal className="size-3" /> <Wifi className="size-3" /> <BatteryFull className="size-3.5" />
            </span>
          </div>
          {/* conversation header */}
          <div className="flex flex-col items-center border-b border-linen/80 pb-3 pt-2">
            <span className="grid size-11 place-items-center rounded-full bg-pine text-gold-light shadow-soft">
              <LogoMark className="size-6" />
            </span>
            <span className="mt-1.5 flex items-center gap-0.5 text-xs font-semibold">
              {t.siteName} <ChevronRight className="size-3 text-muted rtl:rotate-180" />
            </span>
          </div>
          {/* messages */}
          <div className="space-y-2.5 px-3.5 py-4 text-[13px] leading-snug">
            <p className="text-center text-[10px] font-medium text-muted">
              {p.textMessage} · {p.today} 11:02
            </p>
            <div className="max-w-[88%] rounded-2xl rounded-ss-md bg-[#e9e5dc] px-3.5 py-2.5 text-ink">{p.thread[0]}</div>
            <div className="max-w-[88%] overflow-hidden rounded-2xl rounded-ss-md bg-[#e9e5dc] text-ink">
              <div className="relative h-16 bg-ink">
                <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)", backgroundSize: "60px" }} />
                <p lang="ar" className="arabic absolute inset-x-0 bottom-1 text-center text-base text-gold-light">
                  إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
                </p>
              </div>
              <div className="px-3.5 py-2">
                <p className="flex items-center gap-1 font-semibold">
                  <MapPin className="size-3.5 shrink-0 text-emerald" /> {p.details}
                </p>
                <p dir="ltr" className="truncate text-[11px] text-muted rtl:text-right">{host}</p>
              </div>
            </div>
            <p className="pt-2 text-center text-[10px] font-medium text-muted">{p.today} 15:40</p>
            <div className="max-w-[88%] rounded-2xl rounded-ss-md bg-[#e9e5dc] px-3.5 py-2.5 text-ink">{p.thread[1]}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
