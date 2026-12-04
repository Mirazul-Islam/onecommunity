import Link from "next/link";
import { Languages } from "lucide-react";
import { ArchEdge, LogoMark } from "./art";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export async function SiteFooter() {
  const { lang, t } = await getI18n();
  const l = (path: string) => localePath(lang, path);
  const f = t.footer;

  return (
    <>
    <ArchEdge className="text-ink" id="arch-footer" />
    <footer className="relative overflow-hidden bg-ink text-sand/80">
      <div className="pattern-bg absolute inset-0 opacity-60" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
      <div className="container-x relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-sand">
            <span className="grid size-10 place-items-center rounded-xl bg-pine text-sand ring-1 ring-white/10">
              <LogoMark className="size-7" />
            </span>
            <span className="font-display text-xl font-semibold">{t.siteName}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{f.blurb}</p>
          <p className="arabic mt-5 text-start text-2xl text-gold-light" lang="ar">
            ﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ﴾
          </p>
          <p className="mt-1 text-xs text-sand/75">{f.verseMeaning}</p>
        </div>
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">{f.community}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href={l("/announcements")}>{t.common.nav.announcements}</Link></li>
            <li><Link className="hover:text-white" href={l("/report")}>{f.reportLink}</Link></li>
            <li><Link className="hover:text-white" href={l("/guidance")}>{f.guidanceLink}</Link></li>
            <li><Link className="hover:text-white" href={l("/donate")}>{t.common.donate}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">{f.textAlerts}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href={l("/subscribe")}>{f.subscribe}</Link></li>
            <li><Link className="hover:text-white" href={l("/unsubscribe")}>{f.unsubscribe}</Link></li>
            <li className="text-sand/75">{f.replyStop}</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-sand/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t.siteName}. {f.builtWith}</p>
          <div className="flex items-center gap-5">
            <a href={lang === "ar" ? "/" : "/ar"} hrefLang={lang === "ar" ? "en" : "ar"} className="inline-flex items-center gap-1.5 hover:text-sand">
              <Languages className="size-3.5" />
              <span lang={lang === "ar" ? "en" : "ar"}>{t.common.switchTo}</span>
            </a>
            <a href="/admin" className="hover:text-sand">{f.admin}</a>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}
