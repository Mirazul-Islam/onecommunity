"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BellRing, HeartHandshake, Menu, X } from "lucide-react";
import { LogoMark } from "./art";

const NAV = [
  { href: "/announcements", label: "Announcements" },
  { href: "/guidance", label: "Why it matters" },
  { href: "/donate", label: "Donate" },
];

export function SiteHeader({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-linen/70 bg-sand/85 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5" aria-label={`${siteName} home`}>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine text-gold-light shadow-soft transition group-hover:rotate-45">
            <LogoMark className="size-6 transition group-hover:-rotate-45" />
          </span>
          <span className="leading-tight">
            <span className="block whitespace-nowrap font-display text-base font-semibold sm:text-lg">{siteName}</span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-muted sm:block">One Community</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active ? "bg-pine/10 text-pine" : "text-ink/75 hover:bg-white hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/subscribe"
            className="btn-gold relative ml-3 py-2.5 pl-4 pr-5 ring-4 ring-gold/20 hover:ring-gold/30"
          >
            <BellRing className="size-4 animate-ring" /> Get free alerts
            <span className="absolute -right-1 -top-1 flex size-3" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald opacity-60" />
              <span className="relative inline-flex size-3 rounded-full border-2 border-sand bg-emerald" />
            </span>
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          {pathname !== "/subscribe" && (
            <Link href="/subscribe" className="btn-gold whitespace-nowrap px-3.5 py-2.5 ring-4 ring-gold/20">
              <BellRing className="size-4 animate-ring max-[379px]:hidden" /> Get alerts
            </Link>
          )}
        <button
          className="grid size-10 place-items-center rounded-full border border-linen bg-white"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-linen bg-sand md:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-2xl px-4 py-3 text-base font-medium hover:bg-white">
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link href="/subscribe" className="btn-gold">
                <BellRing className="size-4" /> Get alerts
              </Link>
              <Link href="/donate" className="btn-primary">
                <HeartHandshake className="size-4" /> Donate
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
