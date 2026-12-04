"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import { useI18n } from "./lang-provider";
import { splitLocale } from "@/lib/i18n";

const HIDDEN_ON = ["/subscribe", "/unsubscribe", "/admin", "/donate/thank-you", "/report"];
const DISMISS_KEY = "hm-alerts-cta-dismissed";

/** Floating “Get alerts” prompt: a bottom bar on phones, a card in the corner on larger screens. */
export function AlertsCta() {
  const { t, l } = useI18n();
  const { path: pathname } = splitLocale(usePathname());
  const [scrolled, setScrolled] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Announcement pages have their own sticky action bar on phones.
  const hiddenRoute =
    HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/")) || /^\/announcements\/\d+/.test(pathname);
  const visible = scrolled && !dismissed && !hiddenRoute;

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* private mode */
    }
  }

  return (
    <>
      {/* spacer so the phone bar never covers the footer */}
      {visible && <div className="h-24 sm:hidden" aria-hidden="true" />}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-all duration-500 sm:inset-x-auto sm:bottom-6 sm:end-6 sm:p-0 ${
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[120%] opacity-0"
        }`}
        role="complementary"
        aria-label={t.cta.region}
        aria-hidden={!visible}
      >
        <div className="relative flex items-center gap-3 overflow-hidden rounded-3xl bg-ink p-3 text-sand shadow-lift ring-1 ring-gold/40 sm:max-w-sm sm:gap-4 sm:p-4 sm:pe-10">
          <div className="pattern-bg absolute inset-0 opacity-70" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
          <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-gold text-ink sm:size-11">
            <BellRing className="size-5 animate-ring" />
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-tight sm:text-base">{t.cta.title}</span>
            <span className="mt-0.5 block text-xs leading-tight text-sand/85 sm:text-sm">
              {t.cta.sub}<span className="hidden sm:inline">{t.cta.subMore}</span>
            </span>
            <Link href={l("/subscribe")} className="btn-gold mt-3 hidden py-2.5 sm:inline-flex" tabIndex={visible ? 0 : -1}>
              {t.cta.button}
            </Link>
          </span>
          <Link href={l("/subscribe")} className="btn-gold relative shrink-0 whitespace-nowrap px-4 py-2.5 sm:hidden" tabIndex={visible ? 0 : -1}>
            {t.cta.buttonShort}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="relative -ms-1 grid size-8 shrink-0 place-items-center rounded-full text-sand/75 hover:bg-white/10 hover:text-sand sm:absolute sm:end-2 sm:top-2"
            aria-label={t.cta.dismiss}
            tabIndex={visible ? 0 : -1}
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </>
  );
}
