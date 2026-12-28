import "server-only";
import postgres from "postgres";

const url = process.env.POSTGRES_URL;
/** False until a database is connected. The shop then shows the sample products and saves nothing. */
export const dbOn = !!url;

// One pool for the whole server, also while the code reloads during development.
const kept = globalThis as unknown as { shopSql?: postgres.Sql };

export function db() {
  if (!url) throw new Error("No database is connected. Set POSTGRES_URL.");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  // The small local database (npm run db:local) can only do one thing at a time.
  // prepare: false is needed for Supabase's connection pooler.
  return (kept.shopSql ??= postgres(url, { ssl: local ? false : "require", prepare: false, max: local ? 1 : 3, idle_timeout: 20, connect_timeout: 15 }));
}
