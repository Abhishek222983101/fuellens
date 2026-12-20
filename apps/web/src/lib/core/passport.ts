/** Fuel Passport: canonical JSON + SHA-256 hash chain. Same code runs in the server and the browser (Web Crypto). */
export type PEvent = { lot: string; seq: number; type: string; ts: string; payload: Record<string, unknown>; prev: string; hash: string };
export function canonical(v: unknown): string {
  if (v === null || typeof v !== "object") return typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)))) : JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  const o = v as Record<string, unknown>;
  return "{" + Object.keys(o).sort().map((k) => JSON.stringify(k) + ":" + canonical(o[k])).join(",") + "}";
}
export async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const eventBody = (e: Pick<PEvent, "lot" | "seq" | "type" | "ts" | "payload">) => canonical({ lot: e.lot, seq: e.seq, type: e.type, ts: e.ts, payload: e.payload });
export async function hashEvent(prev: string, e: Pick<PEvent, "lot" | "seq" | "type" | "ts" | "payload">) { return sha256(prev + "\n" + eventBody(e)); }
export async function buildChain(lot: string, evs: { type: string; ts: string; payload: Record<string, unknown> }[]): Promise<PEvent[]> {
  const out: PEvent[] = []; let prev = await sha256("genesis:" + lot);
  for (let i = 0; i < evs.length; i++) { const e = { lot, seq: i + 1, ...evs[i] }; const hash = await hashEvent(prev, e); out.push({ ...e, prev, hash }); prev = hash; }
  return out;
}
export async function verifyChain(lot: string, chain: PEvent[]): Promise<{ ok: boolean; brokenAtSeq?: number; head?: string }> {
  let prev = await sha256("genesis:" + lot);
  for (const e of chain) { if (e.prev !== prev || (await hashEvent(prev, e)) !== e.hash) return { ok: false, brokenAtSeq: e.seq }; prev = e.hash; }
  return { ok: true, head: prev };
}
