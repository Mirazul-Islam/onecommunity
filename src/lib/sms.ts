import "server-only";
import { logMessages, setSubscriberStatus, type MessageLog } from "./data";

export type SendResult = { ok: true; id: string | null } | { ok: false; error: string; code?: number };

export function smsConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_MESSAGING_SERVICE_SID || process.env.TWILIO_FROM_NUMBER),
  );
}

/** Send one SMS through Twilio's REST API. Without credentials, prints to the console (dev mode). */
export async function sendSms(to: string, body: string): Promise<SendResult> {
  if (!smsConfigured()) {
    console.log(`\n📱 [SMS dev mode] → ${to}\n${body}\n`);
    return { ok: true, id: null };
  }
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const params = new URLSearchParams({ To: to, Body: body });
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) params.set("MessagingServiceSid", process.env.TWILIO_MESSAGING_SERVICE_SID);
  else params.set("From", process.env.TWILIO_FROM_NUMBER!);

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
    });
    const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string; code?: number };
    if (!res.ok) {
      console.error(`[sms] Twilio refused the text to ${to.slice(0, -4)}****: ${data.code ?? res.status} ${data.message ?? ""}`);
      return { ok: false, error: data.message || `HTTP ${res.status}`, code: data.code };
    }
    return { ok: true, id: data.sid ?? null };
  } catch (err) {
    console.error("[sms] could not reach Twilio:", err);
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

/** Twilio error codes meaning the recipient has opted out or the number can't receive SMS. */
const PERMANENT_FAILURES = new Set([21610, 21614, 21211, 21612]);

export async function broadcast(
  recipients: { phone: string }[],
  body: string,
  announcementId: number | null,
  concurrency = 8,
) {
  const logs: MessageLog[] = [];
  const optedOut: string[] = [];
  const queue = [...recipients];

  async function worker() {
    while (queue.length) {
      const r = queue.shift()!;
      const result = await sendSms(r.phone, body);
      if (result.ok) {
        logs.push({ announcement_id: announcementId, phone: r.phone, status: "sent", provider_id: result.id });
      } else {
        logs.push({ announcement_id: announcementId, phone: r.phone, status: "failed", error: result.error });
        if (result.code && PERMANENT_FAILURES.has(result.code)) optedOut.push(r.phone);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));

  await logMessages(logs).catch((err) => console.error("[sms] could not save delivery log:", err));
  await Promise.all(optedOut.map((phone) => setSubscriberStatus(phone, "unsubscribed").catch(() => {})));
  const sent = logs.filter((l) => l.status === "sent").length;
  return { sent, failed: logs.length - sent };
}
