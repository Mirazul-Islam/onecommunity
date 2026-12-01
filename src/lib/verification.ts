"use server";

import crypto from "node:crypto";
import { normalizePhone, maskPhone } from "./phone";
import {
  bumpVerificationAttempts, getSubscriber, getVerification, markVerificationUsed,
  saveVerification, setSubscriberStatus, upsertSubscriber,
} from "./data";
import { sendSms, smsConfigured } from "./sms";
import { clientIp, rateLimit, sha256 } from "./security";
import { isProd, site } from "./config";

type Purpose = "subscribe" | "unsubscribe";
type Prefs = { name: string; janazah: boolean; sick: boolean };

export type RequestCodeResult =
  | { ok: true; phone: string; masked: string; devCode?: string }
  | { ok: false; error: string; field?: "phone" | "name" | "prefs" | "consent" };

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
    const name = (input.name || "").trim().replace(/\s+/g, " ");
    if (name.length < 2) return { ok: false, field: "name", error: "Please enter your name." };
    if (!input.janazah && !input.sick) return { ok: false, field: "prefs", error: "Choose at least one type of alert." };
    if (!input.consent) return { ok: false, field: "consent", error: "Please agree to receive text alerts." };
    payload = { name: name.slice(0, 80), janazah: !!input.janazah, sick: !!input.sick };
  } else {
    const existing = await getSubscriber(phone);
    if (existing?.status !== "active") return { ok: false, field: "phone", error: "That number isn’t subscribed to alerts." };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`code:phone:${phone}`, 3, 15 * 60)) || !(await rateLimit(`code:ip:${ip}`, 10, 60 * 60))) {
    return { ok: false, error: "Too many codes requested. Please wait a few minutes and try again." };
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await saveVerification(phone, input.purpose, {
    code_hash: hashCode(phone, code),
    payload: payload ? JSON.stringify(payload) : null,
    expires_at: Date.now() + CODE_TTL_MS,
  });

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

  const v = await getVerification(phone, input.purpose);
  if (!v || v.used || v.expires_at < Date.now()) return { ok: false, error: "This code has expired. Please request a new one." };
  if (Number(v.attempts) >= MAX_ATTEMPTS) return { ok: false, error: "Too many incorrect attempts. Please request a new code." };

  if (hashCode(phone, code) !== v.code_hash) {
    await bumpVerificationAttempts(phone, input.purpose);
    const left = MAX_ATTEMPTS - Number(v.attempts) - 1;
    return { ok: false, error: left > 0 ? `That code isn’t right. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many incorrect attempts. Please request a new code." };
  }
  await markVerificationUsed(phone, input.purpose);

  if (input.purpose === "unsubscribe") {
    await setSubscriberStatus(phone, "unsubscribed");
    return { ok: true, message: "You’ve been unsubscribed. You won’t receive any more alerts." };
  }

  const prefs = JSON.parse(v.payload || "{}") as Prefs;
  const wasActive = await upsertSubscriber(phone, prefs);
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
