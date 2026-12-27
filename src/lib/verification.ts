"use server";

import crypto from "node:crypto";
import { normalizePhone, maskPhone } from "./phone";
import {
  bumpVerificationAttempts, getSubscriber, getVerification, markVerificationUsed,
  saveVerification, setSubscriberStatus, upsertSubscriber,
} from "./data";
import { sendSms, smsConfigured } from "./sms";
import { clientIp, rateLimit, sha256 } from "./security";
import { isProd } from "./config";
import { isLang, type Lang } from "./i18n";
import { getDict } from "./dictionaries";
import { isGender, type Gender } from "./announcements";

type Purpose = "subscribe" | "unsubscribe";
type Prefs = { name: string; gender?: Gender; janazah: boolean; sick: boolean; lang?: Lang };

export type RequestCodeResult =
  | { ok: true; phone: string; masked: string; devCode?: string }
  | { ok: false; error: string; field?: "phone" | "name" | "gender" | "prefs" | "consent" };

export type VerifyResult = { ok: true; message: string } | { ok: false; error: string };

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function hashCode(phone: string, code: string) {
  return sha256(`${phone}:${code}:${process.env.SESSION_SECRET || "dev"}`);
}


export async function requestCode(input: Parameters<typeof requestCodeInner>[0]): Promise<RequestCodeResult> {
  try {
    return await requestCodeInner(input);
  } catch (err) {
    console.error("[subscribe] requestCode failed:", err);
    return { ok: false, error: getDict(langOf(input.lang)).errors.unavailable };
  }
}

export async function verifyCode(input: Parameters<typeof verifyCodeInner>[0]): Promise<VerifyResult> {
  try {
    return await verifyCodeInner(input);
  } catch (err) {
    console.error("[subscribe] verifyCode failed:", err);
    return { ok: false, error: getDict(langOf(input.lang)).errors.unavailable };
  }
}

async function requestCodeInner(input: {
  phone: string;
  purpose: Purpose;
  name?: string;
  gender?: string;
  janazah?: boolean;
  sick?: boolean;
  consent?: boolean;
  lang?: string;
}): Promise<RequestCodeResult> {
  const lang = langOf(input.lang);
  const { errors: e, sms } = getDict(lang);
  const siteName = getDict(lang).siteName;
  const phone = normalizePhone(input.phone);
  if (!phone) return { ok: false, field: "phone", error: e.invalidPhone };

  let payload: Prefs | null = null;
  if (input.purpose === "subscribe") {
    const name = (input.name || "").trim().replace(/\s+/g, " ");
    if (name.length < 2) return { ok: false, field: "name", error: e.nameRequired };
    if (!isGender(input.gender)) return { ok: false, field: "gender", error: e.genderRequired };
    if (!input.janazah && !input.sick) return { ok: false, field: "prefs", error: e.prefsRequired };
    if (!input.consent) return { ok: false, field: "consent", error: e.consentRequired };
    payload = { name: name.slice(0, 80), gender: input.gender, janazah: !!input.janazah, sick: !!input.sick, lang };
  } else {
    const existing = await getSubscriber(phone);
    if (existing?.status !== "active") return { ok: false, field: "phone", error: e.notSubscribed };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`code:phone:${phone}`, 3, 15 * 60)) || !(await rateLimit(`code:ip:${ip}`, 10, 60 * 60))) {
    return { ok: false, error: e.tooManyCodes };
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await saveVerification(phone, input.purpose, {
    code_hash: hashCode(phone, code),
    payload: payload ? JSON.stringify(payload) : null,
    expires_at: Date.now() + CODE_TTL_MS,
  });

  const sent = await sendSms(phone, sms.code(code, siteName));
  if (!sent.ok) return { ok: false, field: "phone", error: e.sendFailed };

  return {
    ok: true,
    phone,
    masked: maskPhone(phone),
    devCode: !isProd && !smsConfigured() ? code : undefined,
  };
}

async function verifyCodeInner(input: { phone: string; code: string; purpose: Purpose; lang?: string }): Promise<VerifyResult> {
  const lang = langOf(input.lang);
  const { errors: e } = getDict(lang);
  const phone = normalizePhone(input.phone);
  const code = (input.code || "").replace(/\D/g, "");
  if (!phone || code.length !== 6) return { ok: false, error: e.codeLength };

  const v = await getVerification(phone, input.purpose);
  if (!v || v.used || v.expires_at < Date.now()) return { ok: false, error: e.expired };
  if (Number(v.attempts) >= MAX_ATTEMPTS) return { ok: false, error: e.tooManyAttempts };

  if (hashCode(phone, code) !== v.code_hash) {
    await bumpVerificationAttempts(phone, input.purpose);
    const left = MAX_ATTEMPTS - Number(v.attempts) - 1;
    return { ok: false, error: left > 0 ? e.wrongCode(left) : e.tooManyAttempts };
  }
  await markVerificationUsed(phone, input.purpose);

  if (input.purpose === "unsubscribe") {
    await setSubscriberStatus(phone, "unsubscribed");
    return { ok: true, message: e.unsubscribed };
  }

  const prefs = JSON.parse(v.payload || "{}") as Prefs;
  const smsLang = langOf(prefs.lang);
  const wasActive = await upsertSubscriber(phone, { ...prefs, lang: smsLang });
  if (!wasActive) {
    const d = getDict(smsLang);
    const kinds = [prefs.janazah && d.sms.janazah, prefs.sick && d.sms.sick].filter(Boolean).join(d.sms.and);
    await sendSms(phone, d.sms.welcome(prefs.name ? prefs.name.split(" ")[0] : "", d.siteName, kinds));
  }
  return { ok: true, message: wasActive ? e.updated : e.subscribed };
}

function langOf(value: unknown): Lang {
  return isLang(value) ? value : "en";
}
