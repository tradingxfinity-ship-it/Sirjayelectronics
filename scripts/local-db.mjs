// A small database on this computer, for trying things out without touching the real one.
// Kept in .data/db. Use it with POSTGRES_URL=postgres://postgres:postgres@127.0.0.1:54329/postgres
import { mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
await mkdir(".data", { recursive: true });
const db = await PGlite.create(".data/db");
const server = new PGLiteSocketServer({ db, port: 54329, host: "127.0.0.1", maxConnections: 20 });
await server.start();
console.log("Local database running on port 54329");
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, async () => { await server.stop(); await db.close(); process.exit(0); });
