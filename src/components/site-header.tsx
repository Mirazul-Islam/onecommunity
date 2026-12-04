"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BellRing, HeartHandshake, Languages, Menu, X } from "lucide-react";
import { LogoMark } from "./art";
import { useI18n } from "./lang-provider";
import { localePath, splitLocale } from "@/lib/i18n";

export function SiteHeader() {
  const { lang, t, l } = useI18n();
  const pathname = usePathname();
  const { path } = splitLocale(pathname);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const otherLang = lang === "ar" ? "en" : "ar";
  const switchHref = localePath(otherLang, path);

  const NAV = [
    { href: "/announcements", label: t.common.nav.announcements },
    { href: "/report", label: t.common.nav.report },
    { href: "/guidance", label: t.common.nav.guidance },
    { href: "/donate", label: t.common.nav.donate },
  ];

  const LangSwitch = ({ className = "" }: { className?: string }) =>
    isAdmin ? null : (
      // A full page load (not a client transition) so <html lang/dir> and the root layout switch too.
      <a
        href={switchHref}
        hrefLang={otherLang}
        lang={otherLang}
        title={t.common.switchToLabel}
        className={`inline-flex items-center gap-1.5 rounded-full border border-linen bg-white/70 px-3 py-2 text-sm font-semibold text-ink/80 transition hover:border-ink/25 hover:bg-white ${className}`}
      >
        <Languages className="size-4 text-gold" />
        <span className={otherLang === "ar" ? "font-[family-name:var(--font-arabic)] text-base leading-none" : ""}>
          {t.common.switchTo}
        </span>
      </a>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-linen/70 bg-sand/85 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link href={l("/")} className="group flex min-w-0 items-center gap-2.5" aria-label={`${t.siteName} — ${t.common.home}`}>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine text-sand shadow-soft transition group-hover:-translate-y-0.5 group-hover:shadow-lift">
            <LogoMark className="size-[26px]" />
          </span>
          <span className="leading-tight max-[419px]:hidden md:max-lg:hidden">
            <span className="block whitespace-nowrap font-display text-base font-semibold sm:text-lg">{t.siteName}</span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-muted sm:block">{t.common.tagline}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = path === item.href || path.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={l(item.href)}
                className={`whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition lg:px-4 ${
                  active ? "bg-pine/10 text-pine" : "text-ink/75 hover:bg-white hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <LangSwitch className="ms-1" />
          <Link
            href={l("/subscribe")}
            className="btn-gold relative ms-2 whitespace-nowrap lg:ms-3 py-2.5 ps-4 pe-5 ring-4 ring-gold/20 hover:ring-gold/30"
          >
            <BellRing className="size-4 animate-ring" />
            <span className="lg:hidden">{t.common.getAlerts}</span>
            <span className="max-lg:hidden">{t.common.getFreeAlerts}</span>
            <span className="absolute -end-1 -top-1 flex size-3" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald opacity-60" />
              <span className="relative inline-flex size-3 rounded-full border-2 border-sand bg-emerald" />
            </span>
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <LangSwitch className="px-2.5" />
          {path !== "/subscribe" && (
            <Link href={l("/subscribe")} className="btn-gold whitespace-nowrap px-3.5 py-2.5 ring-4 ring-gold/20">
              <BellRing className="size-4 animate-ring max-[379px]:hidden" /> {t.common.getAlerts}
            </Link>
          )}
          <button
            className="grid size-10 place-items-center rounded-full border border-linen bg-white"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.common.closeMenu : t.common.openMenu}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-linen bg-sand md:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            {NAV.map((item) => (
              <Link key={item.href} href={l(item.href)} className="rounded-2xl px-4 py-3 text-base font-medium hover:bg-white">
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link href={l("/subscribe")} className="btn-gold">
                <BellRing className="size-4" /> {t.common.getAlerts}
              </Link>
              <Link href={l("/donate")} className="btn-primary">
                <HeartHandshake className="size-4" /> {t.common.donate}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
