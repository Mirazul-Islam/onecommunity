import Link from "next/link";
import { LogoMark } from "./art";
import { site } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-sand/80">
      <div className="pattern-bg absolute inset-0 opacity-60" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
      <div className="container-x relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-sand">
            <span className="grid size-9 place-items-center rounded-xl bg-pine text-gold-light">
              <LogoMark className="size-6" />
            </span>
            <span className="font-display text-xl font-semibold">{site.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Helping the Muslims of {site.city} stand by one another — at the hospital bedside and at the janazah prayer.
          </p>
          <p className="arabic mt-5 text-left text-2xl text-gold-light" lang="ar">
            وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ
          </p>
          <p className="mt-1 text-xs text-sand/60">“Cooperate in righteousness and piety.” — Qur’an 5:2</p>
        </div>
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Community</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/announcements">Announcements</Link></li>
            <li><Link className="hover:text-white" href="/guidance">Visiting the sick &amp; janazah</Link></li>
            <li><Link className="hover:text-white" href="/donate">Donate</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Text alerts</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/subscribe">Subscribe or update</Link></li>
            <li><Link className="hover:text-white" href="/unsubscribe">Unsubscribe</Link></li>
            <li className="text-sand/60">Or reply STOP to any message.</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-sand/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. Built with love for our community.</p>
          <Link href="/admin" className="hover:text-sand">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
