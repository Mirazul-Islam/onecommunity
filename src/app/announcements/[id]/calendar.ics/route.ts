import { getAnnouncement } from "@/lib/data";
import { announcementUrl } from "@/lib/announcements";
import { site } from "@/lib/config";

function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
function stamp(local: string, addMinutes = 0) {
  const [d, t] = local.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [h, min] = t.split(":").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day, h, min + addMinutes));
  return dt.toISOString().replace(/[-:]/g, "").slice(0, 15);
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await getAnnouncement(Number(id));
  if (!a || !a.event_at) return new Response("Not found", { status: 404 });

  const title = a.type === "janazah" ? `Janazah: ${a.person_name}` : `Visit ${a.person_name}`;
  const location = [a.location, a.location_detail].filter(Boolean).join(", ");
  const description = [a.event_note, a.details, a.secondary_location ? `Burial: ${a.secondary_location}` : "", announcementUrl(a.id)]
    .filter(Boolean)
    .join("\n\n");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${site.name}//Community Alerts//EN`,
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:announcement-${a.id}@${new URL(site.url).host}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;TZID=${site.timeZone}:${stamp(a.event_at)}`,
    `DTEND;TZID=${site.timeZone}:${stamp(a.event_at, 60)}`,
    `SUMMARY:${esc(title)}`,
    location ? `LOCATION:${esc(location)}` : "",
    `DESCRIPTION:${esc(description)}`,
    `URL:${announcementUrl(a.id)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT45M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="announcement-${a.id}.ics"`,
    },
  });
}
