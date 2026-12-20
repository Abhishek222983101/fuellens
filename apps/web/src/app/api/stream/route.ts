import { STEPS, LOTS } from "@/components/fl/data";
export const dynamic = "force-dynamic";
/** Server-sent events: replays the simulated scenario one lot per second (tagged simulated). */
export async function GET(req: Request) {
  const enc = new TextEncoder(); let i = 0, timer: ReturnType<typeof setInterval>;
  const stream = new ReadableStream({
    start(c) {
      const send = () => { const s = STEPS[i % STEPS.length], k = s.n - 1; c.enqueue(enc.encode(`data: ${JSON.stringify({ simulated: true, lot: LOTS[k].code, n: s.n, camera: s.camera[k].mean, fused: s.fused[k].mean, lo: s.fused[k].lo, hi: s.fused[k].hi, alpha: s.cal.a, beta: s.cal.b, frozen: s.cal.frozen })}\n\n`)); i++; };
      send(); timer = setInterval(send, 1000); req.signal.addEventListener("abort", () => { clearInterval(timer); try { c.close(); } catch { /* closed */ } });
    },
    cancel() { clearInterval(timer); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" } });
}
