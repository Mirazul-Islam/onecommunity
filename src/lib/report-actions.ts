"use server";

import { revalidatePath } from "next/cache";
import { normalizePhone, maskPhone } from "./phone";
import { insertReport, type ReportInput } from "./data";
import { sendSms } from "./sms";
import { clientIp, rateLimit } from "./security";
import { site } from "./config";
import { toGsm } from "./announcements";
import { isLang } from "./i18n";
import { getDict } from "./dictionaries";

export type ReportField = "type" | "person_name" | "submitter_name" | "submitter_phone" | "permission";
export type SubmitReportResult = { ok: true; masked: string } | { ok: false; error: string; field?: ReportField };

const TEXT_FIELDS = [
  "person_name", "subtitle", "event_note", "event_at", "location", "location_detail",
  "secondary_location", "details", "contact", "submitter_name", "submitter_relation", "note",
] as const;

/** A member of the public tells the admins about a janazah or someone who is sick. Nothing is published until an admin approves it. */
export async function submitReport(input: Record<string, unknown>): Promise<SubmitReportResult> {
  const lang = isLang(input.lang) ? input.lang : "en";
  const e = getDict(lang).report.errors;
  try {
    // Bots fill in every field, including this one that people never see.
    if (String(input.website ?? "").trim()) return { ok: true, masked: "" };

    const v = Object.fromEntries(
      TEXT_FIELDS.map((k) => {
        const multiline = k === "details" || k === "note";
        const raw = String(input[k] ?? "");
        const clean = multiline ? raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : raw.replace(/\s+/g, " ");
        return [k, clean.trim().slice(0, multiline ? 2000 : 200) || null];
      }),
    ) as Record<(typeof TEXT_FIELDS)[number], string | null>;
    const type = input.type === "sick" ? "sick" : input.type === "janazah" ? "janazah" : null;

    if (!type) return { ok: false, field: "type", error: e.type };
    if (!v.person_name || v.person_name.length < 2) return { ok: false, field: "person_name", error: e.name };
    if (!v.submitter_name || v.submitter_name.length < 2) return { ok: false, field: "submitter_name", error: e.yourName };
    const phone = normalizePhone(String(input.submitter_phone ?? ""));
    if (!phone) return { ok: false, field: "submitter_phone", error: getDict(lang).errors.invalidPhone };
    if (input.permission !== true) return { ok: false, field: "permission", error: e.permission };
    if (v.event_at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v.event_at)) v.event_at = null;

    const ip = await clientIp();
    if (!(await rateLimit(`report:ip:${ip}`, 6, 60 * 60)) || !(await rateLimit(`report:phone:${phone}`, 4, 60 * 60))) {
      return { ok: false, error: e.tooMany };
    }

    const report: ReportInput = {
      type,
      person_name: v.person_name,
      subtitle: v.subtitle,
      event_at: v.event_at,
      event_note: v.event_note,
      location: v.location,
      location_detail: v.location_detail,
      secondary_location: type === "janazah" ? v.secondary_location : null,
      details: v.details,
      contact: v.contact,
      submitter_name: v.submitter_name,
      submitter_phone: phone,
      submitter_relation: v.submitter_relation,
      note: v.note,
      lang,
    };
    const id = await insertReport(report);
    revalidatePath("/admin", "layout");
    await alertAdmins(id, report).catch((err) => console.error("[report] could not text the admins:", err));
    return { ok: true, masked: maskPhone(phone) };
  } catch (err) {
    console.error("[report] submit failed:", err);
    return { ok: false, error: e.unavailable };
  }
}

/** Text the numbers in ADMIN_ALERT_PHONES so a report doesn't sit unseen. */
async function alertAdmins(id: string, r: ReportInput) {
  const phones = (process.env.ADMIN_ALERT_PHONES || "")
    .split(",")
    .map((p) => normalizePhone(p))
    .filter((p): p is string => Boolean(p));
  if (!phones.length) return;
  const kind = r.type === "janazah" ? "janazah" : "someone who is sick";
  const body = toGsm(
    `${site.name}: new report about ${kind} - ${r.person_name}. Sent by ${r.submitter_name}. Review and approve: ${site.url}/admin/login?next=/admin/reports/${id}`,
  );
  await Promise.all(phones.map((p) => sendSms(p, body)));
}
