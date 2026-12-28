import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const work = (password: string, salt: Buffer) => new Promise<Buffer>((done, fail) => scrypt(password.normalize(), salt, 64, { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 }, (e, key) => (e ? fail(e) : done(key))));

export const MIN_PASSWORD = 10;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64url")}.${(await work(password, salt)).toString("base64url")}`;
}

export async function passwordMatches(password: string, stored: string) {
  const [salt, key] = stored.split(".").map((s) => Buffer.from(s, "base64url"));
  return timingSafeEqual(await work(password, salt), key);
}
