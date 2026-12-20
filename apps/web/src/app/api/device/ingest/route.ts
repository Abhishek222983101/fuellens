import { verifyObs } from "@/lib/core/ingest";

/** Demo ingest: verifies the signature, sequence and time window. State is in memory and NOT persisted (the database-backed version is not built). */
const DEMO_SECRET = process.env.STATION_SECRET_KEY ?? "";
const stations = new Map([["S-DEMO", { secret: DEMO_SECRET, lastSeq: 0 }]]);
export async function POST(req: Request) {
  if (DEMO_SECRET.length < 32) return Response.json({ error: "Ingest is not configured." }, { status: 503 });
  const v = await verifyObs(await req.text(), stations);
  if (v.ok) return Response.json({ ok: true, persisted: false, note: "Verified. This demo endpoint does not store readings." });
  return Response.json({ error: v.reason, expected_seq: v.expectedSeq }, { status: v.status });
}
