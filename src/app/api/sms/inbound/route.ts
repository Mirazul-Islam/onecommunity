import crypto from "node:crypto";
import { run } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { site } from "@/lib/config";

/**
 * Twilio inbound-SMS webhook. Point your number's “A message comes in” webhook to
 *   https://YOUR-SITE/api/sms/inbound
 * Twilio already blocks messages to people who reply STOP; this keeps our list in sync.
 */
function validSignature(req: Request, params: URLSearchParams) {
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!token) return false;
  const signature = req.headers.get("x-twilio-signature") || "";
  const url = `${site.url}/api/sms/inbound`;
  const data = [...params.keys()].sort().reduce((acc, k) => acc + k + params.get(k), url);
  const expected = crypto.createHmac("sha1", token).update(data).digest("base64");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const STOP = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "ARRET"]);
const START = new Set(["START", "YES", "UNSTOP"]);

export async function POST(req: Request) {
  const params = new URLSearchParams(await req.text());
  if (!validSignature(req, params)) return new Response("Forbidden", { status: 403 });

  const from = normalizePhone(params.get("From") || "");
  const word = (params.get("Body") || "").trim().toUpperCase();
  if (from) {
    if (STOP.has(word)) {
      await run(`UPDATE subscribers SET status='unsubscribed', updated_at=datetime('now') WHERE phone=?`, [from]);
    } else if (START.has(word)) {
      await run(`UPDATE subscribers SET status='active', updated_at=datetime('now') WHERE phone=?`, [from]);
    }
  }
  // Empty TwiML: Twilio sends its own compliant STOP/START confirmations.
  return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
    headers: { "Content-Type": "text/xml" },
  });
}
