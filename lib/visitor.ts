import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

/** A scrambled form of the visitor's internet address, enough to slow down repeated attempts without storing the address. */
export async function visitor() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", process.env.POSTGRES_URL ?? "").update(ip).digest("hex").slice(0, 24);
}
