import { site } from "./config";
import { intlLocale, type Lang } from "./i18n";

export type AnnouncementType = "janazah" | "sick";

export type Gender = "male" | "female";
/** Who gets the text for an announcement. The announcement page itself is always public. */
export type Audience = "all" | Gender;
export type RecipientCounts = Record<AnnouncementType, Record<Audience, number>>;

export const isGender = (v: unknown): v is Gender => v === "male" || v === "female";

export type Announcement = {
  id: number;
  type: AnnouncementType;
  audience: Audience;
  person_name: string;
  subtitle: string | null;
  event_at: string | null; // local Halifax time, "YYYY-MM-DDTHH:mm"
  event_note: string | null;
  location: string | null;
  location_detail: string | null;
  secondary_location: string | null;
  details: string | null;
  contact: string | null;
  sms_body: string | null;
  status: "active" | "archived";
  notified_at: string | null;
  sent_count: number;
  failed_count: number;
  created_at: string;
  updated_at: string;
};

export const TYPE_META: Record<
  AnnouncementType,
  { label: string; short: string; arabic: string; blurb: string }
> = {
  janazah: {
    label: "Janazah",
    short: "Janazah prayer",
    arabic: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    blurb: "Join the funeral prayer and accompany our brother or sister on their final journey.",
  },
  sick: {
    label: "Visit the sick",
    short: "Visiting the sick",
    arabic: "لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",
    blurb: "A member of our community is unwell. A visit, a call, or a du‘a means more than you know.",
  },
};

function parseLocal(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
}

/** Formats a stored local time ("2026-11-28T13:30") without shifting time zones. */
export function formatEventDate(value: string | null, style: "long" | "short" = "long", lang: Lang = "en") {
  if (!value) return null;
  const d = parseLocal(value);
  if (!d) return null;
  const date = d.toLocaleDateString(lang === "ar" ? intlLocale("ar") : "en-CA", {
    timeZone: "UTC",
    weekday: style === "long" ? "long" : "short",
    month: style === "long" ? "long" : "short",
    day: "numeric",
  });
  const time = d.toLocaleTimeString(lang === "ar" ? intlLocale("ar") : "en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
  return { date, time, full: `${date} · ${time}` };
}

/**
 * How an event relates to now (Halifax time): a short relative label such as
 * "in 3 hours" / "tomorrow" / "قبل ساعتين", and whether it is upcoming, happening or past.
 */
export function eventTiming(value: string | null, lang: Lang = "en") {
  if (!value) return null;
  const ev = parseLocal(value);
  const now = parseLocal(nowLocal());
  if (!ev || !now) return null;
  const mins = Math.round((ev.getTime() - now.getTime()) / 60000);
  const dayOf = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = Math.round((dayOf(ev) - dayOf(now)) / 86400000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(lang), { numeric: "auto" });
  const cap = (s: string) => (lang === "en" ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  if (mins < -60) return { state: "past" as const, label: cap(rtf.format(days, "day")) };
  if (mins <= 0) return { state: "now" as const, label: null };
  if (mins < 60) return { state: "soon" as const, label: cap(rtf.format(mins, "minute")) };
  if (mins < 6 * 60) return { state: "soon" as const, label: cap(rtf.format(Math.round(mins / 60), "hour")) };
  return { state: "upcoming" as const, label: cap(rtf.format(days, "day")) };
}

/** Current Halifax wall-clock time as "YYYY-MM-DDTHH:mm". */
export function nowLocal() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: site.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** ISO timestamp → friendly relative text ("5 min ago" / "منذ 5 دقائق"). */
export function timeAgo(iso: string, lang: Lang = "en") {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const seconds = Math.round((then - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(lang), { numeric: "auto", style: lang === "ar" ? "long" : "short" });
  if (abs < 60) return rtf.format(0, "second");
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 7 * 86400) return rtf.format(Math.round(seconds / 86400), "day");
  return new Date(then).toLocaleDateString(intlLocale(lang), { timeZone: site.timeZone, month: "short", day: "numeric", year: "numeric" });
}

export function mapsUrl(q: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function announcementUrl(id: number, lang: Lang = "en") {
  return `${site.url}${lang === "ar" ? "/ar" : ""}/announcements/${id}`;
}

type Draft = Pick<
  Announcement,
  "type" | "person_name" | "subtitle" | "event_at" | "event_note" | "location" | "location_detail" | "secondary_location"
>;

export const LINK_TOKEN = "{link}";

/** Replace the {link} token with the announcement's public URL. */
export function renderSms(body: string, id: number) {
  return toGsm(body.split(LINK_TOKEN).join(announcementUrl(id)));
}

/** Swap typographic characters for plain ones so texts stay in the cheaper GSM-7 encoding (160 chars/SMS). */
export function toGsm(text: string) {
  return text
    .replace(/[‘’ʿʾ´`]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[·•]/g, "-")
    .replace(/\u00a0|\u202f/g, " ");
}

/** Default SMS text. Admins can edit it before sending; {link} becomes the announcement URL. */
export function defaultSms(a: Draft) {
  const link = LINK_TOKEN;
  const who = [a.person_name, a.subtitle ? `(${a.subtitle})` : ""].filter(Boolean).join(" ");
  const when = formatEventDate(a.event_at, "short");
  const lines: string[] = [];

  if (a.type === "janazah") {
    lines.push("Inna lillahi wa inna ilayhi raji'un.");
    lines.push(`${who} has passed away.`);
    const time = [a.event_note, when ? `${when.date} at ${when.time}` : ""].filter(Boolean).join(", ");
    if (time || a.location) lines.push(`Janazah: ${[time, a.location ? `at ${a.location}` : ""].filter(Boolean).join(" ")}`);
    if (a.secondary_location) lines.push(`Burial: ${a.secondary_location}`);
    lines.push("Please attend and make du'a.");
  } else {
    lines.push(`Please visit the sick: ${who} is unwell.`);
    const place = [a.location, a.location_detail].filter(Boolean).join(", ");
    if (place) lines.push(`Location: ${place}`);
    if (a.event_note) lines.push(`Visiting: ${a.event_note}`);
    lines.push("Keep them in your du'as.");
  }
  lines.push(`Details: ${link}`);
  lines.push(`- ${site.name}. Reply STOP to opt out.`);
  return lines.join("\n");
}

/** GSM-7 vs UCS-2 segment estimate, for the admin composer. */
export function smsSegments(text: string) {
  const gsm = /^[A-Za-z0-9 \r\n@£$¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ!"#¤%&'()*+,\-./:;<=>?¡ÄÖÑÜ§¿äöñüà^{}\\\[~\]|€]*$/.test(text);
  const len = text.length;
  const single = gsm ? 160 : 70;
  const multi = gsm ? 153 : 67;
  return { length: len, segments: len <= single ? 1 : Math.ceil(len / multi), unicode: !gsm };
}
