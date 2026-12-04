import "server-only";
import { headers } from "next/headers";
import { isLang, type Lang } from "./i18n";
import { getDict } from "./dictionaries";

/** The language of the current request (set by src/proxy.ts). */
export async function getLang(): Promise<Lang> {
  const value = (await headers()).get("x-lang");
  return isLang(value) ? value : "en";
}

export async function getI18n() {
  const lang = await getLang();
  return { lang, t: getDict(lang) };
}
