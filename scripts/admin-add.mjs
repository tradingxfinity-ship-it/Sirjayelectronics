// Creates a login for the admin dashboard, or gives an existing one a new password.
import { createInterface } from "node:readline";
import { hashPassword, MIN_PASSWORD } from "../lib/password.ts";
import { sql } from "./connect.mjs";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const typed = rl[Symbol.asyncIterator]();
async function ask(question, hidden) {
  process.stdout.write(question);
  const write = rl._writeToOutput;
  if (hidden) rl._writeToOutput = () => {};
  const { value = "" } = await typed.next();
  rl._writeToOutput = write;
  if (hidden) process.stdout.write("\n");
  return value;
}
const email = (await ask("Email: ")).trim().toLowerCase();
const password = await ask(`Password (at least ${MIN_PASSWORD} characters, it won't show as you type): `, true);
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < MIN_PASSWORD) {
  console.error(`Nothing saved. Use a real email address and a password of at least ${MIN_PASSWORD} characters.`);
  process.exitCode = 1;
} else {
  const [{ id }] = await sql`insert into admins (email, password) values (${email}, ${await hashPassword(password)}) on conflict (email) do update set password = excluded.password returning id`;
  await sql`delete from admin_sessions where admin_id = ${id}`;
  console.log(`Done. ${email} can now log in at /admin`);
}
await sql.end();
