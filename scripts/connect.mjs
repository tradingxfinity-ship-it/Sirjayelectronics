import postgres from "postgres";
const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("POSTGRES_URL is missing. Add it to the .env.local file first.");
  process.exit(1);
}
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
export const sql = postgres(url, { ssl: local ? false : "require", prepare: false, max: 1, connect_timeout: 15, onnotice: () => {} });
