#!/usr/bin/env node
// Creates a station: prints the signing secret ONCE, stores it AES-256-GCM encrypted. Usage: node tools/provision-station.mjs S-NAME [real|sim|replay]
import { neon } from "@neondatabase/serverless";
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
for (const l of readFileSync(new URL("../.env", import.meta.url), "utf8").split("\n")) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]; }
const [id, kind = "sim"] = process.argv.slice(2); if (!id) { console.error("usage: node apps/web/scripts/provision-station.mjs S-NAME [real|sim|replay]"); process.exit(1); }
const secret = randomBytes(32).toString("hex"), iv = randomBytes(12);
const c = createCipheriv("aes-256-gcm", Buffer.from(process.env.STATION_SECRET_KEY.slice(0, 64), "hex"), iv), body = Buffer.concat([c.update(secret, "utf8"), c.final()]);
const stored = Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
const sql = neon(process.env.DATABASE_URL_UNPOOLED);
await sql`insert into plants (id, name) values ('DEMO-A', 'Demo plant A (simulated)') on conflict do nothing`;
await sql`insert into stations (id, plant_id, kind, secret_enc, secret_fp) values (${id}, 'DEMO-A', ${kind}, ${stored}, ${createHash("sha256").update(secret).digest("hex").slice(0, 12)})`;
console.log(`station ${id} created (${kind}). Secret (shown once): ${secret}`);
