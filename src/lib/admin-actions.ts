"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSession, destroySession, requireAdmin } from "./auth";
import { query, run } from "./db";
import { broadcast } from "./sms";
import { clientIp, rateLimit } from "./security";
import { defaultSms, renderSms, type AnnouncementType } from "./announcements";
import { getAnnouncement } from "./data";

/* ───────── auth ───────── */

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const ip = await clientIp();
  if (!(await rateLimit(`login:${ip}`, 8, 15 * 60))) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  if (!checkPassword(String(formData.get("password") || ""))) {
    return { error: "That password isn’t right." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────── announcements ───────── */

const FIELDS = [
  "person_name", "subtitle", "event_at", "event_note", "location",
  "location_detail", "secondary_location", "details", "contact",
] as const;

function readForm(formData: FormData) {
  const type = formData.get("type") === "sick" ? "sick" : ("janazah" as AnnouncementType);
  const values = Object.fromEntries(
    FIELDS.map((f) => [f, String(formData.get(f) ?? "").trim().slice(0, f === "details" ? 4000 : 300) || null]),
  ) as Record<(typeof FIELDS)[number], string | null>;
  if (values.event_at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.event_at)) values.event_at = null;
  if (type === "sick") values.secondary_location = null;
  const sms_body = String(formData.get("sms_body") ?? "").trim().slice(0, 1000) || defaultSms({ type, ...values, person_name: values.person_name ?? "" });
  return { type, ...values, sms_body };
}

async function recipientsFor(type: AnnouncementType) {
  const col = type === "janazah" ? "notify_janazah" : "notify_sick";
  return query<{ phone: string }>(`SELECT phone FROM subscribers WHERE status = 'active' AND ${col} = 1`);
}

export async function recipientCount(type: AnnouncementType) {
  await requireAdmin();
  return (await recipientsFor(type)).length;
}

async function notify(id: number) {
  const a = await getAnnouncement(id);
  if (!a) return { sent: 0, failed: 0 };
  const body = renderSms(a.sms_body || defaultSms(a), a.id);
  const result = await broadcast(await recipientsFor(a.type), body, a.id);
  await run(
    `UPDATE announcements SET notified_at = datetime('now'), sent_count = sent_count + ?, failed_count = failed_count + ? WHERE id = ?`,
    [result.sent, result.failed, id],
  );
  return result;
}

export async function createAnnouncement(formData: FormData) {
  await requireAdmin();
  const a = readForm(formData);
  if (!a.person_name) throw new Error("Name is required");

  const { lastId } = await run(
    `INSERT INTO announcements (type, person_name, subtitle, event_at, event_note, location, location_detail,
       secondary_location, details, contact, sms_body)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [a.type, a.person_name, a.subtitle, a.event_at, a.event_note, a.location, a.location_detail,
     a.secondary_location, a.details, a.contact, a.sms_body],
  );
  const id = lastId!;
  let qs = "?created=1";
  if (formData.get("send") === "on") {
    const r = await notify(id);
    qs = `?sent=${r.sent}&failed=${r.failed}`;
  }
  revalidatePath("/", "layout");
  redirect(`/admin/announcements/${id}${qs}`);
}

export async function updateAnnouncement(id: number, formData: FormData) {
  await requireAdmin();
  const a = readForm(formData);
  if (!a.person_name) throw new Error("Name is required");
  await run(
    `UPDATE announcements SET type=?, person_name=?, subtitle=?, event_at=?, event_note=?, location=?, location_detail=?,
       secondary_location=?, details=?, contact=?, sms_body=?, updated_at=datetime('now') WHERE id=?`,
    [a.type, a.person_name, a.subtitle, a.event_at, a.event_note, a.location, a.location_detail,
     a.secondary_location, a.details, a.contact, a.sms_body, id],
  );
  let qs = "?saved=1";
  if (formData.get("send") === "on") {
    const r = await notify(id);
    qs = `?sent=${r.sent}&failed=${r.failed}`;
  }
  revalidatePath("/", "layout");
  redirect(`/admin/announcements/${id}${qs}`);
}

export async function setAnnouncementStatus(id: number, status: "active" | "archived") {
  await requireAdmin();
  await run(`UPDATE announcements SET status = ?, updated_at = datetime('now') WHERE id = ?`, [status, id]);
  revalidatePath("/", "layout");
}

export async function deleteAnnouncement(id: number) {
  await requireAdmin();
  await run(`DELETE FROM messages WHERE announcement_id = ?`, [id]);
  await run(`DELETE FROM announcements WHERE id = ?`, [id]);
  revalidatePath("/", "layout");
  redirect("/admin");
}

/* ───────── subscribers ───────── */

export async function removeSubscriber(id: number) {
  await requireAdmin();
  await run(`DELETE FROM subscribers WHERE id = ?`, [id]);
  revalidatePath("/admin/subscribers");
}
