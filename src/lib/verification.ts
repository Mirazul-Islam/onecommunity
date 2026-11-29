"use server";

import crypto from "node:crypto";
import { normalizePhone, maskPhone } from "./phone";
import { query, queryOne, run } from "./db";
import { sendSms, smsConfigured } from "./sms";
import { clientIp, rateLimit, sha256 } from "./security";
import { isProd, site } from "./config";

type Purpose = "subscribe" | "unsubscribe";
type Prefs = { name: string; janazah: boolean; sick: boolean };

export type RequestCodeResult =
  | { ok: true; phone: string; masked: string; devCode?: string }
  | { ok: false; error: string; field?: "phone" | "prefs" | "consent" };

export type VerifyResult = { ok: true; message: string } | { ok: false; error: string };

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function hashCode(phone: string, code: string) {
  return sha256(`${phone}:${code}:${process.env.SESSION_SECRET || "dev"}`);
}

const UNAVAILABLE = "Text alerts are temporarily unavailable. Please try again a little later.";

export async function requestCode(input: Parameters<typeof requestCodeInner>[0]): Promise<RequestCodeResult> {
  try {
    return await requestCodeInner(input);
  } catch (err) {
    console.error("[subscribe] requestCode failed:", err);
    return { ok: false, error: UNAVAILABLE };
  }
}

export async function verifyCode(input: Parameters<typeof verifyCodeInner>[0]): Promise<VerifyResult> {
  try {
    return await verifyCodeInner(input);
  } catch (err) {
    console.error("[subscribe] verifyCode failed:", err);
    return { ok: false, error: UNAVAILABLE };
  }
}

async function requestCodeInner(input: {
  phone: string;
  purpose: Purpose;
  name?: string;
  janazah?: boolean;
  sick?: boolean;
  consent?: boolean;
}): Promise<RequestCodeResult> {
  const phone = normalizePhone(input.phone);
  if (!phone) return { ok: false, field: "phone", error: "Please enter a valid phone number, e.g. (902) 555-1234." };

  let payload: Prefs | null = null;
  if (input.purpose === "subscribe") {
    if (!input.janazah && !input.sick) return { ok: false, field: "prefs", error: "Choose at least one type of alert." };
    if (!input.consent) return { ok: false, field: "consent", error: "Please agree to receive text alerts." };
    payload = { name: (input.name || "").trim().slice(0, 80), janazah: !!input.janazah, sick: !!input.sick };
  } else {
    const existing = await queryOne(`SELECT id FROM subscribers WHERE phone = ? AND status = 'active'`, [phone]);
    if (!existing) return { ok: false, field: "phone", error: "That number isn’t subscribed to alerts." };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`code:phone:${phone}`, 3, 15 * 60)) || !(await rateLimit(`code:ip:${ip}`, 10, 60 * 60))) {
    return { ok: false, error: "Too many codes requested. Please wait a few minutes and try again." };
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await run(`UPDATE verifications SET used = 1 WHERE phone = ? AND purpose = ? AND used = 0`, [phone, input.purpose]);
  await run(
    `INSERT INTO verifications (phone, purpose, code_hash, payload, expires_at) VALUES (?, ?, ?, ?, ?)`,
    [phone, input.purpose, hashCode(phone, code), payload ? JSON.stringify(payload) : null, Date.now() + CODE_TTL_MS],
  );

  const sent = await sendSms(phone, `${code} is your ${site.name} verification code. It expires in 10 minutes.`);
  if (!sent.ok) return { ok: false, field: "phone", error: "We couldn’t send a text to that number. Please check it and try again." };

  return {
    ok: true,
    phone,
    masked: maskPhone(phone),
    devCode: !isProd && !smsConfigured() ? code : undefined,
  };
}

async function verifyCodeInner(input: { phone: string; code: string; purpose: Purpose }): Promise<VerifyResult> {
  const phone = normalizePhone(input.phone);
  const code = (input.code || "").replace(/\D/g, "");
  if (!phone || code.length !== 6) return { ok: false, error: "Enter the 6-digit code we texted you." };

  const v = await queryOne<{ id: number; code_hash: string; payload: string | null; attempts: number; expires_at: number }>(
    `SELECT id, code_hash, payload, attempts, expires_at FROM verifications
      WHERE phone = ? AND purpose = ? AND used = 0 ORDER BY id DESC LIMIT 1`,
    [phone, input.purpose],
  );
  if (!v || Number(v.expires_at) < Date.now()) return { ok: false, error: "This code has expired. Please request a new one." };
  if (Number(v.attempts) >= MAX_ATTEMPTS) return { ok: false, error: "Too many incorrect attempts. Please request a new code." };

  if (hashCode(phone, code) !== v.code_hash) {
    await run(`UPDATE verifications SET attempts = attempts + 1 WHERE id = ?`, [v.id]);
    const left = MAX_ATTEMPTS - Number(v.attempts) - 1;
    return { ok: false, error: left > 0 ? `That code isn’t right. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many incorrect attempts. Please request a new code." };
  }
  await run(`UPDATE verifications SET used = 1 WHERE id = ?`, [v.id]);

  if (input.purpose === "unsubscribe") {
    await run(`UPDATE subscribers SET status = 'unsubscribed', updated_at = datetime('now') WHERE phone = ?`, [phone]);
    return { ok: true, message: "You’ve been unsubscribed. You won’t receive any more alerts." };
  }

  const prefs = JSON.parse(v.payload || "{}") as Prefs;
  const existing = await query<{ status: string }>(`SELECT status FROM subscribers WHERE phone = ?`, [phone]);
  await run(
    `INSERT INTO subscribers (phone, name, notify_janazah, notify_sick, status, consent_at)
     VALUES (?, ?, ?, ?, 'active', datetime('now'))
     ON CONFLICT(phone) DO UPDATE SET
       name = COALESCE(NULLIF(excluded.name, ''), subscribers.name),
       notify_janazah = excluded.notify_janazah,
       notify_sick = excluded.notify_sick,
       status = 'active',
       consent_at = datetime('now'),
       updated_at = datetime('now')`,
    [phone, prefs.name || null, prefs.janazah ? 1 : 0, prefs.sick ? 1 : 0],
  );

  const wasActive = existing[0]?.status === "active";
  if (!wasActive) {
    const kinds = [prefs.janazah && "janazah", prefs.sick && "visiting-the-sick"].filter(Boolean).join(" & ");
    await sendSms(
      phone,
      `Assalamu alaikum${prefs.name ? " " + prefs.name.split(" ")[0] : ""}! You're subscribed to ${site.name} ${kinds} alerts. JazakAllahu khayran for showing up for our community. Reply STOP to opt out.`,
    );
  }
  return {
    ok: true,
    message: wasActive ? "Your alert preferences have been updated." : "You’re subscribed. We’ve sent you a welcome text.",
  };
}
