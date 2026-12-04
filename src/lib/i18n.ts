export type Lang = "en" | "ar";

export const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

/** Locale for Intl formatting. Arabic keeps Western digits and the Gregorian calendar. */
export const intlLocale = (lang: Lang) => (lang === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-CA");

/** Prefix a site path for the given language: ("/donate", "ar") → "/ar/donate". */
export function localePath(lang: Lang, path: string) {
  if (lang === "en") return path;
  return path === "/" ? "/ar" : `/ar${path}`;
}

/** Split "/ar/donate" into { lang: "ar", path: "/donate" }. */
export function splitLocale(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/ar" || pathname.startsWith("/ar/")) return { lang: "ar", path: pathname.slice(3) || "/" };
  return { lang: "en", path: pathname };
}
