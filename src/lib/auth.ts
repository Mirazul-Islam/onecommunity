import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeEqual } from "./security";
import { isProd } from "./config";

const COOKIE = "hm_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    if (isProd) throw new Error("SESSION_SECRET must be set (at least 16 characters) in production.");
    return "dev-only-insecure-session-secret";
  }
  return s;
}

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD || (isProd ? "" : "admin");
  if (!expected) return false;
  return safeEqual(crypto.createHash("sha256").update(input).digest("hex"), crypto.createHash("sha256").update(expected).digest("hex"));
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Returns a human-readable problem if admin login can't work in this environment. */
export async function adminConfigProblem() {
  if (!isProd) return null;
  const missing = [
    !process.env.ADMIN_PASSWORD && "ADMIN_PASSWORD",
    (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16) && "SESSION_SECRET",
  ].filter(Boolean);
  return missing.length ? `Set ${missing.join(" and ")} in your hosting environment variables, then redeploy.` : null;
}

export async function isAdmin() {
  if (await adminConfigProblem()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const idx = value.lastIndexOf(".");
  if (idx < 0) return false;
  const payload = value.slice(0, idx);
  const sig = value.slice(idx + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now() / 1000;
}

/** Where to send an admin after signing in. Only admin pages on this site, so the link can't be used to redirect elsewhere. */
export function safeAdminPath(next: unknown): string {
  const path = typeof next === "string" ? next : "";
  return /^\/admin(\/[\w-]+)*$/.test(path) && !path.startsWith("/admin/login") ? path : "/admin";
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
