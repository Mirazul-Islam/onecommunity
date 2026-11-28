import { site } from "./config";

export type AnnouncementType = "janazah" | "sick";

export type Announcement = {
  id: number;
  type: AnnouncementType;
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
export function formatEventDate(value: string | null, style: "long" | "short" = "long") {
  if (!value) return null;
  const d = parseLocal(value);
  if (!d) return null;
  const date = d.toLocaleDateString("en-CA", {
    timeZone: "UTC",
    weekday: style === "long" ? "long" : "short",
    month: style === "long" ? "long" : "short",
    day: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
  return { date, time, full: `${date} · ${time}` };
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

/** SQLite "YYYY-MM-DD HH:MM:SS" (UTC) → friendly relative text. */
export function timeAgo(sqliteUtc: string) {
  const then = new Date(sqliteUtc.replace(" ", "T") + "Z").getTime();
  const diff = Math.max(0, Date.now() - then) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  const days = Math.floor(diff / 86400);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(then).toLocaleDateString("en-CA", { timeZone: site.timeZone, month: "short", day: "numeric", year: "numeric" });
}

export function mapsUrl(q: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function announcementUrl(id: number) {
  return `${site.url}/announcements/${id}`;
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
