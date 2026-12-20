import { hasDb, sql } from "@/lib/server/db";
/** Public: the canonical chain for a lot (no internal ids). */
export async function GET(_: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  if (!hasDb() || !/^[A-Za-z0-9_-]{3,40}$/.test(code)) return Response.json({ error: "not found" }, { status: 404 });
  const rows = (await sql()`select lot_code as lot, seq, type, to_char(ts at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as ts, payload, prev_hash as prev, hash from passport_events where lot_code = ${code} order by seq`) as unknown[];
  if (!rows.length) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ lot: code, chain: rows });
}
