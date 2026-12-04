import type { Narration } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

const KIND_LABEL: Record<Narration["kind"], { en: string; ar: string }> = {
  quran: { en: "Qur’an", ar: "القرآن الكريم" },
  hadith: { en: "Hadith", ar: "الحديث الشريف" },
  qudsi: { en: "Hadith Qudsi", ar: "حديث قدسي" },
};

/**
 * A Qur’an verse or hadith: the Arabic original (when we have it) above the English translation,
 * with the source in both languages. On the Arabic site only the original is shown.
 */
export function NarrationCard({
  n,
  tone = "light",
  size = "md",
  className = "",
  lang = "en",
}: {
  n: Narration;
  lang?: Lang;
  tone?: "light" | "dark" | "glass";
  size?: "md" | "lg";
  className?: string;
}) {
  const dark = tone === "dark";
  const surface =
    tone === "light"
      ? "border border-linen/80 bg-white/85 shadow-soft"
      : tone === "glass"
        ? "border border-white/10 bg-white/5 backdrop-blur"
        : "border border-white/10 bg-ink/40";
  const accent = dark || tone === "glass" ? "text-gold-light" : "text-gold-deep";
  const muted = dark || tone === "glass" ? "text-sand/75" : "text-muted";
  const isQuran = n.kind === "quran";
  const label = KIND_LABEL[n.kind];

  if (lang === "ar" && n.arabic) {
    return (
      <figure className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 ${surface} ${className}`}>
        <p className={`font-[family-name:var(--font-arabic)] text-sm font-semibold ${accent}`}>{label.ar}</p>
        <blockquote
          className={`arabic mt-3 ${size === "lg" ? "text-[1.8rem] sm:text-[2.2rem]" : "text-[1.5rem] sm:text-[1.75rem]"} ${
            isQuran ? (dark || tone === "glass" ? "text-gold-light" : "text-pine") : ""
          }`}
          style={{ lineHeight: 2.05 }}
        >
          {n.arabic}
        </blockquote>
        <figcaption className={`mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm ${muted}`}>
          <span className="font-[family-name:var(--font-arabic)] text-base">{n.sourceAr}</span>
          <span dir="ltr" className="text-xs opacity-80">{n.source}</span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 ${surface} ${className}`}>
      <div className={`flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] ${accent}`}>
        <span>{label.en}</span>
        <span lang="ar" dir="rtl" className="font-[family-name:var(--font-arabic)] text-sm normal-case tracking-normal">
          {label.ar}
        </span>
      </div>

      {n.arabic && (
        <>
          <p
            lang="ar"
            dir="rtl"
            className={`arabic mt-4 text-right ${size === "lg" ? "text-[1.7rem] sm:text-[2.1rem]" : "text-[1.45rem] sm:text-[1.65rem]"} ${
              isQuran ? (dark || tone === "glass" ? "text-gold-light" : "text-pine") : ""
            }`}
            style={{ lineHeight: 2.05 }}
          >
            {n.arabic}
          </p>
          <div className={`my-4 h-px w-full ${dark || tone === "glass" ? "bg-white/10" : "bg-linen"}`} />
        </>
      )}

      <blockquote className={`font-display leading-relaxed ${n.arabic ? "" : "mt-4"} ${size === "lg" ? "text-xl" : "text-lg"}`}>
        “{n.text}”
      </blockquote>

      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <span className={accent}>{n.source}</span>
        {n.sourceAr && (
          <span lang="ar" dir="rtl" className={`font-[family-name:var(--font-arabic)] text-base ${muted}`}>
            {n.sourceAr}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
