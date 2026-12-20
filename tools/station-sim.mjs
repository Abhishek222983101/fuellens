#!/usr/bin/env node
// Station simulator: posts signed observations to the ingest endpoint. Usage: DEMO_STATION_SECRET=... node tools/station-sim.mjs [baseUrl] [count] [startSeq]
import { createHmac } from "node:crypto";
const canon = (v) => v === null || typeof v !== "object" ? (typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)))) : JSON.stringify(v)) : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
const [base = "http://localhost:3000", count = "3", start = "1"] = process.argv.slice(2), secret = process.env.DEMO_STATION_SECRET; if (!secret) { console.error("set DEMO_STATION_SECRET"); process.exit(1); }
for (let i = 0; i < +count; i++) {
  const body = { station: "S-DEMO", seq: +start + i, ts: new Date().toISOString(), lot: `LOT-SIMSTATION-${Date.now()}`, weight_g: 1000 + 10 * i, image_hashes: [createHmac("sha256", "img").update(String(i)).digest("hex").slice(0, 16)] };
  const sig = createHmac("sha256", secret).update(canon(body)).digest("hex"); const r = await fetch(base + "/api/device/ingest", { method: "POST", body: JSON.stringify({ ...body, sig }) }); console.log(body.seq, r.status, await r.text());
}
