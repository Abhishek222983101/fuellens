// pnpm tsx scripts/db.mts push|seed : creates the schema and seeds simulated lots with full passports (all rows tagged sim/demo).
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { SCHEMA } from "../db/schema";
import sc from "../src/content/data/scenario.json";
for (const l of readFileSync(new URL("../.env", import.meta.url), "utf8").split("\n")) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]; }
const sql = neon(process.env.DATABASE_URL_UNPOOLED!);
const cmd = process.argv[2];
if (cmd === "push") { for (const s of SCHEMA) await sql.query(s); console.log("schema ok"); }
if (cmd === "seed") {
  const { passportFor, LOTS } = await import("../src/components/fl/data");
  await sql`insert into plants (id, name) values ('DEMO-A', 'Demo plant A (simulated)') on conflict do nothing`;
  for (const s of ["SUP-01", "SUP-02", "SUP-03"]) await sql`insert into suppliers (id, name) values (${s}, ${"Supplier " + s + " (demo)"}) on conflict do nothing`;
  for (let i = 0; i < LOTS.length; i++) {
    const L = LOTS[i], sup = i >= 8 && i <= 14 ? "SUP-03" : i % 2 ? "SUP-02" : "SUP-01";
    await sql`insert into lots (code, plant_id, supplier_id, net_kg, stage, data_tag) values (${L.code}, 'DEMO-A', ${sup}, ${1200 + (i % 5) * 140}, 'closed', 'sim') on conflict (code) do nothing`;
    const have = (await sql`select count(*)::int as n from passport_events where lot_code = ${L.code}`) as { n: number }[];
    if (have[0].n === 0) for (const e of await passportFor(L.code)) await sql`insert into passport_events (lot_code, seq, type, ts, payload, prev_hash, hash) values (${L.code}, ${e.seq}, ${e.type}, ${e.ts}, ${JSON.stringify(e.payload)}::jsonb, ${e.prev}, ${e.hash})`;
  }
  console.log("seeded", sc.lots.length, "lots");
}
