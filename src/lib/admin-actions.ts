"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSession, destroySession, requireAdmin } from "./auth";
import { broadcast } from "./sms";
import { clientIp, rateLimit } from "./security";
import { defaultSms, isGender, renderSms, type Audience, type AnnouncementType } from "./announcements";
import {
  deleteAnnouncementDoc, deleteReportDoc, deleteSubscriber, getAnnouncement, getReport, insertAnnouncement, recipientPhones,
  recordNotification, setAnnouncementStatusDoc, setReportStatusDoc, setSubscriberGenderDoc, updateAnnouncementDoc,
} from "./data";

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
  const audience: Audience = isGender(formData.get("audience")) ? (formData.get("audience") as Audience) : "all";
  const values = Object.fromEntries(
    FIELDS.map((f) => [f, String(formData.get(f) ?? "").trim().slice(0, f === "details" ? 4000 : 300) || null]),
  ) as Record<(typeof FIELDS)[number], string | null>;
  if (values.event_at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.event_at)) values.event_at = null;
  if (type === "sick") values.secondary_location = null;
  const sms_body = String(formData.get("sms_body") ?? "").trim().slice(0, 1000) || defaultSms({ type, ...values, person_name: values.person_name ?? "" });
  return { type, audience, ...values, sms_body };
}

export async function recipientCount(type: AnnouncementType, audience: Audience = "all") {
  await requireAdmin();
  return (await recipientPhones(type, audience)).length;
}

async function notify(id: number) {
  const a = await getAnnouncement(id);
  if (!a) return { sent: 0, failed: 0 };
  const body = renderSms(a.sms_body || defaultSms(a), a.id);
  const result = await broadcast(await recipientPhones(a.type, a.audience), body, a.id);
  await recordNotification(id, result.sent, result.failed);
  return result;
}

/** Save a new announcement from the admin form and (optionally) text subscribers. Returns the new id and a status query string. */
async function publishFromForm(formData: FormData) {
  const a = readForm(formData);
  if (!a.person_name) throw new Error("Name is required");
  const { type, audience, person_name, subtitle, event_at, event_note, location, location_detail, secondary_location, details, contact, sms_body } = a;
  const id = await insertAnnouncement({
    type, audience, person_name, subtitle, event_at, event_note, location, location_detail, secondary_location, details, contact, sms_body,
  });
  let qs = "?created=1";
  if (formData.get("send") === "on") {
    const r = await notify(id);
    qs = `?sent=${r.sent}&failed=${r.failed}`;
  }
  return { id, qs };
}

export async function createAnnouncement(formData: FormData) {
  await requireAdmin();
  const { id, qs } = await publishFromForm(formData);
  revalidatePath("/", "layout");
  redirect(`/admin/announcements/${id}${qs}`);
}

export async function updateAnnouncement(id: number, formData: FormData) {
  await requireAdmin();
  const a = readForm(formData);
  if (!a.person_name) throw new Error("Name is required");
  await updateAnnouncementDoc(id, { ...a, person_name: a.person_name });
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
  await setAnnouncementStatusDoc(id, status);
  revalidatePath("/", "layout");
}

export async function deleteAnnouncement(id: number) {
  await requireAdmin();
  await deleteAnnouncementDoc(id);
  revalidatePath("/", "layout");
  redirect("/admin");
}

/* ───────── reports sent in by the public ───────── */

export async function approveReport(reportId: string, formData: FormData) {
  await requireAdmin();
  const report = await getReport(reportId);
  if (!report) throw new Error("Report not found");
  if (report.status === "approved" && report.announcement_id) redirect(`/admin/announcements/${report.announcement_id}`);
  const { id, qs } = await publishFromForm(formData);
  await setReportStatusDoc(reportId, "approved", id);
  revalidatePath("/", "layout");
  redirect(`/admin/announcements/${id}${qs}&from=report`);
}

export async function setReportStatus(reportId: string, status: "pending" | "dismissed") {
  await requireAdmin();
  await setReportStatusDoc(reportId, status);
  revalidatePath("/admin", "layout");
}

export async function deleteReport(reportId: string) {
  await requireAdmin();
  await deleteReportDoc(reportId);
  revalidatePath("/admin", "layout");
  redirect("/admin/reports");
}

/* ───────── subscribers ───────── */

export async function setSubscriberGender(phone: string, gender: string) {
  await requireAdmin();
  await setSubscriberGenderDoc(phone, isGender(gender) ? gender : null);
  revalidatePath("/admin", "layout");
}

export async function removeSubscriber(phone: string) {
  await requireAdmin();
  await deleteSubscriber(phone);
  revalidatePath("/admin/subscribers");
}
