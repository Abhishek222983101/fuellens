#!/usr/bin/env node
// Independent passport verifier: node:crypto only, no app code. Usage: node tools/verify.mjs chain.json
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const canon = (v) => v === null || typeof v !== "object" ? (typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)))) : JSON.stringify(v))
  : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
const h = (s) => createHash("sha256").update(s).digest("hex");
export function verify(lot, chain) {
  let prev = h("genesis:" + lot);
  for (const e of chain) {
    const body = canon({ lot: e.lot, seq: e.seq, type: e.type, ts: e.ts, payload: e.payload });
    if (e.prev !== prev || h(prev + "\n" + body) !== e.hash) return { ok: false, brokenAtSeq: e.seq };
    prev = e.hash;
  }
  return { ok: true, head: prev };
}
if (process.argv[1]?.endsWith("verify.mjs") && process.argv[2]) {
  const j = JSON.parse(readFileSync(process.argv[2], "utf8")); const r = verify(j.lot, j.chain); console.log(JSON.stringify(r)); process.exit(r.ok ? 0 : 1);
}
