import "server-only";
import { createHash } from "node:crypto";
import { sql } from "./db";
import { decryptSecret } from "./crypto";
import { verifyObs, type Obs } from "@/lib/core/ingest";
import { hashEvent, sha256 } from "@/lib/core/passport";

/** Verify a signed observation against the stations table, then persist it and append passport events; quarantine on any failure. */
export async function ingest(raw: string): Promise<{ status: number; body: Record<string, unknown> }> {
  const db = sql(); let id = "";
  try { id = String(JSON.parse(raw)?.station ?? ""); } catch { /* handled by verifyObs */ }
  const rows = id ? ((await db`select secret_enc, last_seq from stations where id = ${id}`) as { secret_enc: string; last_seq: number }[]) : [];
  const map = new Map(rows.length ? [[id, { secret: decryptSecret(rows[0].secret_enc), lastSeq: rows[0].last_seq }]] : []);
  const v = await verifyObs(raw, map);
  if (!v.ok) {
    await db`insert into quarantine (station_id, reason, raw_sha256) values (${id || null}, ${v.reason}, ${createHash("sha256").update(raw.slice(0, 262144)).digest("hex")})`;
    return { status: v.status, body: { error: v.reason, expected_seq: v.expectedSeq } };
  }
  const o = JSON.parse(raw) as Obs;
  await db`insert into lots (code, plant_id, stage, data_tag) select ${o.lot}, plant_id, 'received', (case when kind = 'real' then 'live' else 'sim' end) from stations where id = ${o.station} on conflict (code) do nothing`;
  const last = (await db`select seq, hash from passport_events where lot_code = ${o.lot} order by seq desc limit 1`) as { seq: number; hash: string }[];
  const prev = last[0]?.hash ?? (await sha256("genesis:" + o.lot)), seq = (last[0]?.seq ?? 0) + 1;
  const ev = { lot: o.lot, seq, type: "imaged", ts: o.ts, payload: { station: o.station, station_seq: o.seq, weight_g: o.weight_g, image_hashes: o.image_hashes } };
  const hash = await hashEvent(prev, ev);
  await db.transaction([
    db`insert into station_observations (station_id, seq, lot_code, ts, weight_g, image_hashes) values (${o.station}, ${o.seq}, ${o.lot}, ${o.ts}, ${o.weight_g}, ${JSON.stringify(o.image_hashes)}::jsonb)`,
    db`insert into passport_events (lot_code, seq, type, ts, payload, prev_hash, hash) values (${o.lot}, ${seq}, ${ev.type}, ${ev.ts}, ${JSON.stringify(ev.payload)}::jsonb, ${prev}, ${hash})`,
    db`update stations set last_seq = ${o.seq} where id = ${o.station}`,
  ]);
  return { status: 200, body: { ok: true, persisted: true, passport_seq: seq, hash } };
}
