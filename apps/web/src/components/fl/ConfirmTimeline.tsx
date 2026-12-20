"use client";
import { useMemo, useState, useEffect } from "react";
import { LOTS, STEPS } from "./data";
import { DataTag } from "@/components/kit";

const W = 760, H = 300, PL = 44, PR = 12, PT = 14, PB = 34;
export function ConfirmTimeline({ focus, compact = false }: { focus?: number; compact?: boolean }) {
  const [n, setN] = useState(STEPS.length), [play, setPlay] = useState(false), [table, setTable] = useState(false);
  const st = STEPS[Math.max(0, Math.min(STEPS.length - 1, n - 3))];
  useEffect(() => { if (!play) return; const id = setInterval(() => setN((v) => { if (v >= STEPS.length + 2) { setPlay(false); return v; } return v + 1; }), 600); return () => clearInterval(id); }, [play]);
  const x = (i: number) => PL + (i / (LOTS.length - 1)) * (W - PL - PR), y = (v: number) => PT + (1 - (v - 10) / 50) * (H - PT - PB);
  const cnt = st.fused.length;
  const band = useMemo(() => st.fused.map((f, i) => `${i ? "L" : "M"}${x(i)},${y(f.hi)}`).join("") + st.fused.slice().reverse().map((f, j) => `L${x(cnt - 1 - j)},${y(f.lo)}`).join("") + "Z", [st, cnt]);
  const line = (a: { mean: number }[]) => a.map((e, i) => `${i ? "L" : "M"}${x(i)},${y(e.mean)}`).join("");
  const f = focus != null && focus < cnt ? focus : null;
  const last = cnt - 1;
  return (
    <figure className="rounded-xl border border-hairline bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-2 text-[12px]"><DataTag kind="sim" /><span className="font-mono text-muted-foreground">after {cnt} lots · α={st.cal.a.toFixed(1)} β={st.cal.b.toFixed(2)}{st.cal.frozen ? " · calibration FROZEN" : ""}</span></div>
        {!compact && <div className="flex items-center gap-2">
          <button type="button" onClick={() => { setN(3); setPlay(true); }} className="h-8 rounded-sm border border-hairline-strong px-3 text-[13px] hover:bg-surface-2">Replay</button>
          <input aria-label="Replay position (lots seen)" type="range" min={3} max={STEPS.length + 2} value={n} onChange={(e) => { setPlay(false); setN(+e.target.value); }} className="w-40 accent-[#B45309]" /></div>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" className="w-full" aria-label={`Moisture by lot. Fused estimate ${st.fused[last].mean.toFixed(1)} percent for the latest lot.`}>
        {[10, 20, 30, 40, 50, 60].map((v) => <g key={v}><line x1={PL} x2={W - PR} y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".07" /><text x={PL - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity=".55" className="font-mono">{v}</text></g>)}
        {LOTS.map((l, i) => i % 3 === 0 && <text key={i} x={x(i)} y={H - 12} textAnchor="middle" fontSize="10" fill="currentColor" opacity=".55" className="font-mono">{i + 1}</text>)}
        <text x={PL} y={H - 1} fontSize="10" fill="currentColor" opacity=".5">lot number →</text><text x={4} y={12} fontSize="10" fill="currentColor" opacity=".5">moisture % (wet basis)</text>
        <path d={band} fill="#0F766E" opacity=".14" />
        <path d={line(LOTS.slice(0, cnt).map((l) => ({ mean: l.w_true })))} fill="none" stroke="#09090B" strokeWidth="1.4" />
        <path d={line(st.camera)} fill="none" stroke="#3F5A86" strokeWidth="1.4" strokeDasharray="5 4" />
        {st.camera.map((c, i) => <g key={i}><line x1={x(i)} x2={x(i)} y1={y(c.lo)} y2={y(c.hi)} stroke="#3F5A86" opacity=".35" /><circle cx={x(i)} cy={y(LOTS[i].cam)} r="2.4" fill="none" stroke="#3F5A86" /></g>)}
        <path d={line(st.fused)} fill="none" stroke="#0F766E" strokeWidth="2.2" />
        {LOTS.slice(0, cnt).map((l, i) => l.oven != null && <g key={i}><rect x={x(i) - 3.5} y={y(l.oven) - 3.5} width="7" height="7" fill="#09090B" /></g>)}
        {LOTS.slice(0, cnt).map((l, i) => l.drift > 0 && i === 12 ? <g key="d"><line x1={x(i)} x2={x(i)} y1={PT} y2={H - PB} stroke="#B45309" strokeDasharray="2 3" /><text x={x(i) + 4} y={PT + 10} fontSize="10" fill="#B45309">camera drift +6 pts starts</text></g> : null)}
        {f != null && <g><line x1={x(f)} x2={x(f)} y1={PT} y2={H - PB} stroke="#B45309" opacity=".5" /><circle cx={x(f)} cy={y(st.fused[f].mean)} r="5" fill="#0F766E" stroke="#fff" strokeWidth="1.5" /></g>}
      </svg>
      <figcaption className="flex flex-wrap gap-x-5 gap-y-1 pt-2 text-[12px] text-muted-foreground">
        <span><i className="mr-1 inline-block h-0.5 w-5 bg-[#09090B] align-middle" />truth (simulated)</span><span><i className="mr-1 inline-block h-0.5 w-5 align-middle" style={{ borderTop: "2px dashed #3F5A86" }} />camera, corrected, 90% interval</span>
        <span><i className="mr-1 inline-block h-0.5 w-5 bg-[#0F766E] align-middle" />fused (boiler-confirmed)</span><span><i className="mr-1 inline-block size-2 bg-[#09090B] align-middle" />oven sample</span>
      </figcaption>
      <p className="pt-2 text-[13px] leading-relaxed text-muted-foreground">Latest lot: camera says <b className="text-ink">{st.camera[last].mean.toFixed(1)} %</b> [{st.camera[last].lo.toFixed(0)}–{st.camera[last].hi.toFixed(0)}], fused says <b className="text-confirmed">{st.fused[last].mean.toFixed(1)} %</b> [{st.fused[last].lo.toFixed(0)}–{st.fused[last].hi.toFixed(0)}], simulated truth {LOTS[last].w_true.toFixed(1)} %. Intervals are model intervals; conformal calibration is future work.</p>
      <button type="button" className="mt-1 text-[12px] underline underline-offset-2" onClick={() => setTable((t) => !t)}>{table ? "Hide" : "Show"} data table</button>
      {table && <div tabIndex={0} role="region" aria-label="Scrollable data table" className="mt-2 max-h-56 overflow-auto"><table className="w-full text-left font-mono text-[11.5px]"><thead><tr className="text-muted-foreground"><th>lot</th><th>truth</th><th>camera raw</th><th>camera corr.</th><th>boiler-only</th><th>fused</th></tr></thead><tbody>{st.fused.map((e, i) => <tr key={i}><td>{i + 1}</td><td>{LOTS[i].w_true.toFixed(1)}</td><td>{LOTS[i].cam.toFixed(1)}</td><td>{st.camera[i].mean.toFixed(1)}</td><td>{st.boilerOnly[i].mean.toFixed(1)} ±{st.boilerOnly[i].sd.toFixed(1)}</td><td>{e.mean.toFixed(1)} [{e.lo.toFixed(0)}–{e.hi.toFixed(0)}]</td></tr>)}</tbody></table></div>}
    </figure>
  );
}
