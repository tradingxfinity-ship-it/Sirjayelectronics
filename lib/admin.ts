import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, dbOn } from "./db";

const COOKIE = "sirjay-admin";
const DAYS = 30;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Who is logged in to the dashboard, or null. Checked in the database every time, so logging out really ends it. */
export const currentAdmin = cache(async (): Promise<{ id: number; email: string } | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbOn) return null;
  const [admin] = await db()<{ id: number; email: string }[]>`select a.id, a.email from admin_sessions s join admins a on a.id = s.admin_id where s.token = ${hash(token)} and s.expires_at > now()`;
  return admin ?? null;
});

/**
 * Every dashboard page and action starts with this. While no database is connected the dashboard only
 * holds samples, so anyone may look. Connecting one brings the login back by itself.
 */
export async function requireAdmin() {
  if (!dbOn) {
    await cookies(); // keeps the pages fresh on every visit
    return { id: 0, email: "" };
  }
  return (await currentAdmin()) ?? redirect("/admin/login");
}

export async function startSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  await db()`delete from admin_sessions where expires_at < now()`;
  await db()`insert into admin_sessions (token, admin_id, expires_at) values (${hash(token)}, ${adminId}, now() + ${DAYS} * interval '1 day')`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db()`delete from admin_sessions where token = ${hash(token)}`;
  jar.delete({ name: COOKIE, path: "/admin" });
}
