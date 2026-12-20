import { describe, it, expect } from "vitest";
import { neon } from "@neondatabase/serverless";
import { verifyChain, type PEvent } from "../src/lib/core/passport";
import { sign } from "../src/lib/core/ingest";
import { encryptSecret } from "../src/lib/server/crypto";
import { ingest } from "../src/lib/server/ingest-db";

const url = process.env.DATABASE_URL_UNPOOLED, run = url ? describe : describe.skip;
run("database (live Neon): append-only passport, persistent signed ingest, quarantine", () => {
  const sql = neon(url!);
  const chainOf = async (code: string) => (await sql`select lot_code as lot, seq, type, to_char(ts at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as ts, payload, prev_hash as prev, hash from passport_events where lot_code = ${code} order by seq`) as unknown as PEvent[];
  it("blocks UPDATE and DELETE on passport_events (SC-20)", async () => {
    await expect(sql`update passport_events set type = 'x' where lot_code = 'LOT-SIM-0001'`).rejects.toThrow(/append-only/);
    await expect(sql`delete from passport_events where lot_code = 'LOT-SIM-0001'`).rejects.toThrow(/append-only/); });
  it("the seeded passports stored in the database verify", async () => {
    for (const code of ["LOT-SIM-0001", "LOT-SIM-0015", "LOT-SIM-0024"]) { const c = await chainOf(code); expect(c.length).toBeGreaterThan(5); expect((await verifyChain(code, c)).ok, code).toBe(true); } });
  it("a tampered copy of a stored chain is caught at the exact event", async () => {
    const c = await chainOf("LOT-SIM-0015"); (c[2].payload as Record<string, unknown>).tampered = true; expect(await verifyChain("LOT-SIM-0015", c)).toEqual({ ok: false, brokenAtSeq: 3 }); });
  it("persistent ingest: good reading stored and chained; replay, flipped byte and unknown station quarantined", async () => {
    const id = `S-TEST-${Date.now()}`, secret = "f".repeat(64), lot = `LOT-TEST-${Date.now()}`;
    await sql`insert into stations (id, plant_id, kind, secret_enc, secret_fp) values (${id}, 'DEMO-A', 'sim', ${encryptSecret(secret)}, 'test')`;
    const body = (seq: number) => ({ station: id, seq, ts: new Date().toISOString(), lot, weight_g: 1000, image_hashes: ["a1"] });
    const signed = async (b: ReturnType<typeof body>) => JSON.stringify({ ...b, sig: await sign(secret, b) });
    const ok = await ingest(await signed(body(1))); expect(ok.status).toBe(200); expect(ok.body.persisted).toBe(true);
    expect((await ingest(await signed(body(1)))).status).toBe(409);
    expect((await ingest((await signed(body(2))).replace('"weight_g":1000', '"weight_g":1001'))).status).toBe(401);
    expect((await ingest(await signed({ ...body(2), station: "S-NOPE" }))).status).toBe(401);
    const ok2 = await ingest(await signed(body(2))); expect(ok2.status).toBe(200);
    const c = await chainOf(lot); expect(c.length).toBe(2); expect((await verifyChain(lot, c)).ok).toBe(true);
    const q = (await sql`select count(*)::int as n from quarantine where station_id = ${id}`) as { n: number }[]; expect(q[0].n).toBe(2);
    const st = (await sql`select last_seq from stations where id = ${id}`) as { last_seq: number }[]; expect(st[0].last_seq).toBe(2); });
});
