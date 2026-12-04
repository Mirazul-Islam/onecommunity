"use client";

import { createContext, useContext } from "react";
import { localePath, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";

const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** Current language, its dictionary, and a helper that prefixes links for that language. */
export function useI18n() {
  const lang = useContext(LangContext);
  return { lang, t: getDict(lang), l: (path: string) => localePath(lang, path) };
}
