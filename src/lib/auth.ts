import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const NAME = "alto_admin";
const DAYS = 7;

function env(key: "ADMIN_PASSWORD" | "SESSION_SECRET") {
  const v = process.env[key];
  if (!v) throw new Error(`${key} is not set (see .env.example)`);
  return v;
}

// The password is part of the key, so changing it signs everyone out.
const sign = (exp: string) =>
  createHmac("sha256", env("SESSION_SECRET") + env("ADMIN_PASSWORD")).update(exp).digest("hex");
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const checkPassword = (p: string) => same(p, env("ADMIN_PASSWORD"));

export async function startSession() {
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400,
  });
}

export const endSession = async () => void (await cookies()).delete(NAME);

export async function requireAdmin() {
  const [exp, mac] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  if (!exp || !mac || !same(mac, sign(exp)) || Number(exp) < Date.now()) redirect("/admin/login");
}
