/** Signed-ingest verification (design contract, runs on Web Crypto). Order of checks matches docs/PROTOTYPE-IMPLEMENTATION-PLAN §4.1. */
import { canonical } from "./passport";
export type Obs = { station: string; seq: number; ts: string; lot: string; weight_g: number; image_hashes: string[]; sig: string };
export type Verdict = { ok: true } | { ok: false; status: number; reason: "too_large" | "bad_schema" | "unknown_station" | "stale_ts" | "seq_replay" | "seq_gap" | "bad_signature"; expectedSeq?: number };
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sign(secret: string, body: Omit<Obs, "sig">): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(canonical(body))));
}
const eq = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function verifyObs(raw: string, stations: Map<string, { secret: string; lastSeq: number }>, now = Date.now()): Promise<Verdict> {
  if (raw.length > 262144) return { ok: false, status: 413, reason: "too_large" };
  let o: Obs; try { o = JSON.parse(raw); } catch { return { ok: false, status: 400, reason: "bad_schema" }; }
  if (typeof o?.station !== "string" || !Number.isInteger(o.seq) || typeof o.ts !== "string" || typeof o.lot !== "string" || typeof o.sig !== "string" || !Array.isArray(o.image_hashes)) return { ok: false, status: 400, reason: "bad_schema" };
  const st = stations.get(o.station); if (!st) return { ok: false, status: 401, reason: "unknown_station" };
  const t = Date.parse(o.ts); if (!Number.isFinite(t) || Math.abs(now - t) > 300_000) return { ok: false, status: 400, reason: "stale_ts" };
  if (o.seq <= st.lastSeq) return { ok: false, status: 409, reason: "seq_replay", expectedSeq: st.lastSeq + 1 };
  if (o.seq !== st.lastSeq + 1) return { ok: false, status: 409, reason: "seq_gap", expectedSeq: st.lastSeq + 1 };
  const { sig, ...body } = o; if (!eq(await sign(st.secret, body), sig)) return { ok: false, status: 401, reason: "bad_signature" };
  st.lastSeq = o.seq; return { ok: true };
}
