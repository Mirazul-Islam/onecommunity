import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { firestore } from "./firebase";
import { isGender, type Announcement, type AnnouncementType, type Audience, type Gender, type RecipientCounts } from "./announcements";

/*
 * Firestore layout
 *   announcements/{id}        id is a short number (1, 2, 3…) so links in texts stay short
 *   subscribers/{+1902…}      one document per phone number (E.164)
 *   messages/{auto}           delivery log, one document per text sent
 *   verifications/{purpose_phone}  pending one-time codes
 *   rate_limits/{key}         recent attempts, for throttling
 *   meta/counters             running counter for announcement ids
 *   reports/{auto}            news sent in by the public, waiting for an admin to approve
 */

const col = {
  announcements: () => firestore().collection("announcements"),
  subscribers: () => firestore().collection("subscribers"),
  messages: () => firestore().collection("messages"),
  verifications: () => firestore().collection("verifications"),
  rateLimits: () => firestore().collection("rate_limits"),
  counters: () => firestore().collection("meta").doc("counters"),
  reports: () => firestore().collection("reports"),
};

const now = () => new Date().toISOString();

/* ───────────────────────── announcements ───────────────────────── */

export type AnnouncementInput = Pick<
  Announcement,
  | "type" | "audience" | "person_name" | "subtitle" | "event_at" | "event_note" | "location"
  | "location_detail" | "secondary_location" | "details" | "contact" | "sms_body"
>;

function toAnnouncement(id: string, d: FirebaseFirestore.DocumentData): Announcement {
  return {
    id: Number(id),
    type: d.type,
    audience: isGender(d.audience) ? d.audience : "all",
    person_name: d.person_name ?? "",
    subtitle: d.subtitle ?? null,
    event_at: d.event_at ?? null,
    event_note: d.event_note ?? null,
    location: d.location ?? null,
    location_detail: d.location_detail ?? null,
    secondary_location: d.secondary_location ?? null,
    details: d.details ?? null,
    contact: d.contact ?? null,
    sms_body: d.sms_body ?? null,
    status: d.status ?? "active",
    notified_at: d.notified_at ?? null,
    sent_count: Number(d.sent_count ?? 0),
    failed_count: Number(d.failed_count ?? 0),
    created_at: d.created_at,
    updated_at: d.updated_at,
  };
}

export async function getAnnouncement(id: number) {
  if (!Number.isInteger(id) || id < 1) return null;
  const snap = await col.announcements().doc(String(id)).get();
  return snap.exists ? toAnnouncement(snap.id, snap.data()!) : null;
}

export async function listAnnouncements(opts: { status?: "active" | "archived"; type?: AnnouncementType; limit?: number } = {}) {
  // Newest first, filtered in memory — keeps queries simple so no composite indexes are needed.
  const snap = await col.announcements().orderBy("created_at", "desc").limit(500).get();
  return snap.docs
    .map((d) => toAnnouncement(d.id, d.data()))
    .filter((a) => (!opts.status || a.status === opts.status) && (!opts.type || a.type === opts.type))
    .slice(0, opts.limit ?? 50);
}

export async function insertAnnouncement(input: AnnouncementInput) {
  const db = firestore();
  return db.runTransaction(async (tx) => {
    const counter = await tx.get(col.counters());
    const id = Number(counter.data()?.announcements ?? 0) + 1;
    tx.set(col.counters(), { announcements: id }, { merge: true });
    tx.set(col.announcements().doc(String(id)), {
      ...input,
      status: "active",
      notified_at: null,
      sent_count: 0,
      failed_count: 0,
      created_at: now(),
      updated_at: now(),
    });
    return id;
  });
}

export async function updateAnnouncementDoc(id: number, input: AnnouncementInput) {
  await col.announcements().doc(String(id)).update({ ...input, updated_at: now() });
}

export async function setAnnouncementStatusDoc(id: number, status: "active" | "archived") {
  await col.announcements().doc(String(id)).update({ status, updated_at: now() });
}

export async function recordNotification(id: number, sent: number, failed: number) {
  await col.announcements().doc(String(id)).update({
    notified_at: now(),
    sent_count: FieldValue.increment(sent),
    failed_count: FieldValue.increment(failed),
  });
}

export async function deleteAnnouncementDoc(id: number) {
  const logs = await col.messages().where("announcement_id", "==", id).get();
  for (let i = 0; i < logs.docs.length; i += 400) {
    const batch = firestore().batch();
    logs.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await col.announcements().doc(String(id)).delete();
}

/* ───────────────────────── reports (sent in by the public) ───────────────────────── */

export type ReportStatus = "pending" | "approved" | "dismissed";

export type ReportInput = Omit<AnnouncementInput, "sms_body" | "audience"> & {
  submitter_name: string;
  submitter_phone: string;
  submitter_relation: string | null;
  note: string | null;
  lang: "en" | "ar";
};

export type Report = ReportInput & {
  id: string;
  status: ReportStatus;
  announcement_id: number | null;
  created_at: string;
  updated_at: string;
};

function toReport(id: string, d: FirebaseFirestore.DocumentData): Report {
  return {
    id,
    type: d.type === "sick" ? "sick" : "janazah",
    person_name: d.person_name ?? "",
    subtitle: d.subtitle ?? null,
    event_at: d.event_at ?? null,
    event_note: d.event_note ?? null,
    location: d.location ?? null,
    location_detail: d.location_detail ?? null,
    secondary_location: d.secondary_location ?? null,
    details: d.details ?? null,
    contact: d.contact ?? null,
    submitter_name: d.submitter_name ?? "",
    submitter_phone: d.submitter_phone ?? "",
    submitter_relation: d.submitter_relation ?? null,
    note: d.note ?? null,
    lang: d.lang === "ar" ? "ar" : "en",
    status: d.status === "approved" || d.status === "dismissed" ? d.status : "pending",
    announcement_id: d.announcement_id ?? null,
    created_at: d.created_at,
    updated_at: d.updated_at,
  };
}

export async function insertReport(input: ReportInput) {
  const ref = await col.reports().add({ ...input, status: "pending", announcement_id: null, created_at: now(), updated_at: now() });
  return ref.id;
}

export async function getReport(id: string) {
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) return null;
  const snap = await col.reports().doc(id).get();
  return snap.exists ? toReport(snap.id, snap.data()!) : null;
}

export async function listReports(limit = 100) {
  const snap = await col.reports().orderBy("created_at", "desc").limit(limit).get();
  return snap.docs.map((d) => toReport(d.id, d.data()));
}

export async function countPendingReports() {
  const snap = await col.reports().where("status", "==", "pending").count().get();
  return snap.data().count;
}

export async function setReportStatusDoc(id: string, status: ReportStatus, announcementId: number | null = null) {
  await col.reports().doc(id).update({ status, announcement_id: announcementId, updated_at: now() });
}

export async function deleteReportDoc(id: string) {
  await col.reports().doc(id).delete();
}

/* ───────────────────────── subscribers ───────────────────────── */

export type Subscriber = {
  phone: string;
  name: string | null;
  gender: Gender | null; // null for people who joined before we asked
  notify_janazah: boolean;
  notify_sick: boolean;
  status: "active" | "unsubscribed";
  consent_at: string | null;
  created_at: string;
  updated_at: string;
};

function toSubscriber(d: FirebaseFirestore.DocumentData): Subscriber {
  return {
    phone: d.phone,
    name: d.name ?? null,
    gender: isGender(d.gender) ? d.gender : null,
    notify_janazah: Boolean(d.notify_janazah),
    notify_sick: Boolean(d.notify_sick),
    status: d.status === "unsubscribed" ? "unsubscribed" : "active",
    consent_at: d.consent_at ?? null,
    created_at: d.created_at,
    updated_at: d.updated_at,
  };
}

export async function getSubscriber(phone: string) {
  const snap = await col.subscribers().doc(phone).get();
  return snap.exists ? toSubscriber(snap.data()!) : null;
}

/** Create or re-activate a subscriber. Returns whether they were already active. */
export async function upsertSubscriber(phone: string, prefs: { name: string; gender?: Gender; janazah: boolean; sick: boolean; lang?: "en" | "ar" }) {
  const ref = col.subscribers().doc(phone);
  return firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const wasActive = snap.exists && snap.data()?.status === "active";
    tx.set(
      ref,
      {
        phone,
        name: prefs.name || snap.data()?.name || null,
        gender: prefs.gender || snap.data()?.gender || null,
        notify_janazah: prefs.janazah,
        notify_sick: prefs.sick,
        lang: prefs.lang || "en",
        status: "active",
        consent_at: now(),
        updated_at: now(),
        ...(snap.exists ? {} : { created_at: now() }),
      },
      { merge: true },
    );
    return wasActive;
  });
}

export async function setSubscriberStatus(phone: string, status: "active" | "unsubscribed") {
  const ref = col.subscribers().doc(phone);
  if ((await ref.get()).exists) await ref.update({ status, updated_at: now() });
}

export async function setSubscriberGenderDoc(phone: string, gender: Gender | null) {
  const ref = col.subscribers().doc(phone);
  if ((await ref.get()).exists) await ref.update({ gender, updated_at: now() });
}

export async function deleteSubscriber(phone: string) {
  await col.subscribers().doc(phone).delete();
}

export async function listSubscribers(status?: "active" | "unsubscribed") {
  const q = status ? col.subscribers().where("status", "==", status) : col.subscribers();
  const snap = await q.get();
  return snap.docs.map((d) => toSubscriber(d.data())).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Active subscribers to one type of alert, optionally only men or only women. */
function recipientsQuery(type: AnnouncementType, audience: Audience) {
  const q = col.subscribers()
    .where("status", "==", "active")
    .where(type === "janazah" ? "notify_janazah" : "notify_sick", "==", true);
  return audience === "all" ? q : q.where("gender", "==", audience);
}

export async function recipientPhones(type: AnnouncementType, audience: Audience) {
  const snap = await recipientsQuery(type, audience).select("phone").get();
  return snap.docs.map((d) => ({ phone: d.get("phone") as string }));
}

export async function recipientCounts(): Promise<RecipientCounts> {
  const count = async (type: AnnouncementType, audience: Audience) =>
    (await recipientsQuery(type, audience).count().get()).data().count;
  const forType = async (type: AnnouncementType) => {
    const [all, male, female] = await Promise.all([count(type, "all"), count(type, "male"), count(type, "female")]);
    return { all, male, female };
  };
  const [janazah, sick] = await Promise.all([forType("janazah"), forType("sick")]);
  return { janazah, sick };
}

export async function subscriberStats() {
  const active = col.subscribers().where("status", "==", "active");
  const [total, janazah, sick] = await Promise.all([
    active.count().get(),
    active.where("notify_janazah", "==", true).count().get(),
    active.where("notify_sick", "==", true).count().get(),
  ]);
  return { total: total.data().count, janazah: janazah.data().count, sick: sick.data().count };
}

/* ───────────────────────── message log ───────────────────────── */

export type MessageLog = { announcement_id: number | null; phone: string; status: "sent" | "failed"; provider_id?: string | null; error?: string | null };

export async function logMessages(rows: MessageLog[]) {
  for (let i = 0; i < rows.length; i += 400) {
    const batch = firestore().batch();
    for (const r of rows.slice(i, i + 400)) batch.set(col.messages().doc(), { ...r, created_at: now() });
    await batch.commit();
  }
}

/* ───────────────────────── verification codes ───────────────────────── */

export type Verification = { code_hash: string; payload: string | null; attempts: number; expires_at: number; used: boolean };

const verificationId = (phone: string, purpose: string) => `${purpose}_${phone}`;

export async function saveVerification(phone: string, purpose: string, v: Omit<Verification, "attempts" | "used">) {
  await col.verifications().doc(verificationId(phone, purpose)).set({
    ...v,
    phone,
    purpose,
    attempts: 0,
    used: false,
    created_at: now(),
    expire_at: Timestamp.fromMillis(v.expires_at + 24 * 3600 * 1000), // for an optional Firestore TTL policy
  });
}

export async function getVerification(phone: string, purpose: string) {
  const snap = await col.verifications().doc(verificationId(phone, purpose)).get();
  if (!snap.exists) return null;
  const d = snap.data()!;
  return { code_hash: d.code_hash, payload: d.payload ?? null, attempts: Number(d.attempts ?? 0), expires_at: Number(d.expires_at), used: Boolean(d.used) } as Verification;
}

export async function bumpVerificationAttempts(phone: string, purpose: string) {
  await col.verifications().doc(verificationId(phone, purpose)).update({ attempts: FieldValue.increment(1) });
}

export async function markVerificationUsed(phone: string, purpose: string) {
  await col.verifications().doc(verificationId(phone, purpose)).update({ used: true });
}

/* ───────────────────────── rate limiting ───────────────────────── */

/** Sliding-window limit. Returns true (and records the hit) when the action is allowed. */
export async function hitRateLimit(key: string, limit: number, windowSeconds: number) {
  const ref = col.rateLimits().doc(key.replace(/[^\w+.:-]/g, "_").slice(0, 300));
  return firestore().runTransaction(async (tx) => {
    const nowMs = Date.now();
    const since = nowMs - windowSeconds * 1000;
    const hits = ((await tx.get(ref)).data()?.hits as number[] | undefined)?.filter((t) => t > since) ?? [];
    if (hits.length >= limit) return false;
    hits.push(nowMs);
    tx.set(ref, { hits, expire_at: Timestamp.fromMillis(nowMs + windowSeconds * 1000) });
    return true;
  });
}

/* ───────────────────────── helpers ───────────────────────── */

/** Public pages use this so a database hiccup shows an empty list instead of crashing the page. */
export async function orFallback<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (err) {
    console.error("[data] falling back after database error:", err);
    return fallback;
  }
}
