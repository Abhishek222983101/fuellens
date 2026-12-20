import { hasDb } from "@/lib/server/db";
import { ingest } from "@/lib/server/ingest-db";

/** Signed station ingest: verifies HMAC, sequence, window; stores the observation and appends a passport event; quarantines rejects. */
export async function POST(req: Request) {
  if (!hasDb()) return Response.json({ error: "Ingest is not configured." }, { status: 503 });
  try { const r = await ingest(await req.text()); return Response.json(r.body, { status: r.status }); }
  catch (e) { console.error(e); return Response.json({ error: "Something went wrong. Try again." }, { status: 500 }); }
}
