import "server-only";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { hitRateLimit } from "./data";

export function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

/** Sliding-window rate limit. Returns true when the action is allowed (and records it). */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  return hitRateLimit(key, limit, windowSeconds);
}
