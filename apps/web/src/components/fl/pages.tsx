"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageHeader, Section, DataTag } from "@/components/kit";
import { ConfirmTimeline } from "./ConfirmTimeline";
import { LOTS, STEPS, SERIES, DEMO_LOT, lotIndex, passportFor } from "./data";
import { FUELS, efficiency, lhvAr, fuelSpend } from "@/lib/core/fuelmodel";
import { check, DEFAULT_BAND } from "@/lib/core/shield";
import { planO2, slagRisk, blendForMoisture } from "@/lib/core/advisor";
import { Gauge } from "@/components/ui/x21/gauge";
import { DataStream } from "@/components/ui/x21/data-stream";
import { verifyChain, type PEvent } from "@/lib/core/passport";

const card = "rounded-xl border border-hairline bg-surface p-5";
const mono = "font-mono text-[12.5px] text-muted-foreground";
const fin = STEPS[STEPS.length - 1];
const mae = (a: { mean: number }[]) => a.reduce((s, v, i) => s + Math.abs(v.mean - LOTS[i].w_true), 0) / a.length;
const rawMae = LOTS.reduce((s, l) => s + Math.abs(l.cam - l.w_true), 0) / LOTS.length;
const Stat = ({ k, v, tag }: { k: string; v: string; tag?: React.ReactNode }) => <div className={card}><div className="text-[13px] text-muted-foreground">{k}</div><div className="font-mono text-[26px] tracking-tight">{v}</div>{tag}</div>;

export function LivePage() {
  const [i, setI] = useState(14);
  const [tick, setTick] = useState<{ lot: string; fused: number; lo: number; hi: number } | null>(null);
  const [feed, setFeed] = useState<{ timestamp: string; text: string; type: "info" | "warning" | "success" }[]>([]);
  useEffect(() => { const es = new EventSource("/api/stream"); es.onmessage = (m) => { const d = JSON.parse(m.data); setTick(d); setFeed((f) => [...f.slice(-39), { timestamp: new Date().toLocaleTimeString("en-GB"), text: `${d.lot}  camera ${d.camera.toFixed(1)}%  fused ${d.fused.toFixed(1)}% [${d.lo.toFixed(0)}–${d.hi.toFixed(0)}]  α ${d.alpha.toFixed(1)} β ${d.beta.toFixed(2)}${d.frozen ? "  calibration frozen" : ""}`, type: d.frozen ? "warning" : "info" }]); }; return () => es.close(); }, []);
  const f = fin.fused[i], c = fin.camera[i];
  return (<>
    <PageHeader eyebrow="Live · simulated station and boiler" title="A lot on the belt, and the boiler's answer.">Slate is what the camera thinks. Teal is the boiler-confirmed estimate. Press Replay and watch the band tighten when the boiler speaks, and the camera drift get corrected.</PageHeader>
    <Section>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat k="Lots in the scenario" v={String(LOTS.length)} tag={<DataTag kind="sim" />} />
        <Stat k="Camera error, raw" v={`${rawMae.toFixed(1)} pts`} tag={<DataTag kind="sim" />} />
        <Stat k="Camera error, self-corrected" v={`${mae(fin.camera).toFixed(1)} pts`} tag={<DataTag kind="sim" />} />
        <Stat k="Fused error" v={`${mae(fin.fused).toFixed(1)} pts`} tag={<DataTag kind="sim" />} />
      </div>
      <div className="mt-4 flex items-center gap-2 font-mono text-[12.5px] text-muted-foreground" role="status" aria-live="off"><DataTag kind="sim" />{tick ? <span>stream: {tick.lot} fused {tick.fused.toFixed(1)} % [{tick.lo.toFixed(0)}–{tick.hi.toFixed(0)}]</span> : <span>connecting to /api/stream…</span>}</div>
      <div className="mt-6"><ConfirmTimeline focus={i} /></div>
      <div className="mt-6"><DataStream title="Simulated reading stream (server-sent events)" entries={feed} maxVisible={7} streaming /></div>
      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <div className={card}>
          <label className="text-[13px] text-muted-foreground" htmlFor="lotpick">Pick a lot</label>
          <select id="lotpick" value={i} onChange={(e) => setI(+e.target.value)} className="mt-1 h-10 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono text-[13px]">{LOTS.map((l, k) => <option key={k} value={k}>{l.code}{k === 14 ? " (= LOT-DEMO-0042)" : ""}</option>)}</select>
          <dl className="mt-4 grid grid-cols-2 gap-y-2 text-[14px]"><dt className="text-muted-foreground">Camera (corrected)</dt><dd className="font-mono">{c.mean.toFixed(1)} % [{c.lo.toFixed(0)}–{c.hi.toFixed(0)}] <DataTag kind="estimate" /></dd>
            <dt className="text-muted-foreground">Boiler-only</dt><dd className="font-mono">{fin.boilerOnly[i].mean.toFixed(1)} % ±{fin.boilerOnly[i].sd.toFixed(1)}</dd>
            <dt className="text-muted-foreground">Fused</dt><dd className="font-mono">{f.mean.toFixed(1)} % [{f.lo.toFixed(0)}–{f.hi.toFixed(0)}] <DataTag kind="confirmed" /></dd>
            <dt className="text-muted-foreground">Energy per kg (LHV)</dt><dd className="font-mono">{lhvAr(FUELS["rice-husk-like"], f.mean / 100).toFixed(1)} MJ/kg</dd></dl>
          <Link href={`/lot/LOT-SIM-${String(i + 1).padStart(4, "0")}`} className="mt-4 inline-flex h-10 items-center rounded-md bg-brand px-4 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">Open the lot</Link>
        </div>
        <div className={card}><div className="pb-2 text-[13px] text-muted-foreground">Boiler signals (simulated, last readings)</div>
          <div tabIndex={0} role="region" aria-label="Scrollable table" className="max-h-56 overflow-auto"><table className="w-full text-left font-mono text-[12px]"><thead className="text-muted-foreground"><tr><th>min</th><th>O₂ %</th><th>steam t/h</th><th>furnace °C</th><th>fuel in flame</th></tr></thead><tbody>{SERIES.slice(-14).reverse().map((s) => <tr key={s.t}><td>{s.t}</td><td>{s.o2}</td><td>{s.steam}</td><td>{s.furnace}</td><td>{s.w_flame.toFixed(1)} %</td></tr>)}</tbody></table></div></div>
      </div>
    </Section></>);
}

export function LotPage({ code }: { code: string }) {
  const i = lotIndex(code), L = LOTS[i], f = fin.fused[i], c = fin.camera[i], b = fin.boilerOnly[i];
  const [ev, setEv] = useState<PEvent[]>([]);
  useEffect(() => { passportFor(code).then(setEv); }, [code]);
  return (<>
    <PageHeader eyebrow={`Lot ${code}`} title="What is in this lot, and how sure we are.">One lot, three views: the camera, the boiler, and both together. {code === DEMO_LOT && "LOT-DEMO-0042 is simulated lot 15, a wet lot after rain."}</PageHeader>
    <Section>
      <div className="grid gap-4 md:grid-cols-3">
        <div className={card}><div className="text-[13px] text-muted-foreground">Early: camera</div><div className="font-mono text-[28px]">{c.mean.toFixed(1)} %</div><div className={mono}>90% interval {c.lo.toFixed(0)}–{c.hi.toFixed(0)} · raw reading {L.cam.toFixed(1)}</div><DataTag kind="estimate" /></div>
        <div className={card}><div className="text-[13px] text-muted-foreground">Late: boiler response (learned, simulated data)</div><div className="font-mono text-[28px]">{b.mean.toFixed(1)} %</div><div className={mono}>±{b.sd.toFixed(1)} · confirmed about 22 min after loading</div><DataTag kind="sim" /></div>
        <div className={`${card} border-confirmed/40`}><div className="text-[13px] text-muted-foreground">Fused</div><Gauge value={f.mean} label="Fused moisture, wet basis" threshold={40} className="mx-auto my-2 w-[230px]" /><div className="font-mono text-[28px] text-confirmed">{f.mean.toFixed(1)} %</div><div className={mono}>90% interval {f.lo.toFixed(0)}–{f.hi.toFixed(0)} · energy {lhvAr(FUELS["rice-husk-like"], f.mean / 100).toFixed(1)} MJ/kg</div><DataTag kind="confirmed" /></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-[14px]"><span className="text-muted-foreground">Simulated truth {L.w_true.toFixed(1)} %{L.oven != null ? ` · oven sample ${L.oven}` : ""}</span><DataTag kind="sim" /></div>
      <div className="mt-6"><ConfirmTimeline focus={i} compact /></div>
      <div className={`${card} mt-6`}><div className="pb-2 text-[13px] text-muted-foreground">Passport events ({ev.length})</div>
        <ol className="space-y-1 font-mono text-[12.5px]">{ev.map((e) => <li key={e.seq}>{e.seq}. {e.type} <span className="text-muted-foreground">· {e.hash.slice(0, 8)}…{e.hash.slice(-4)}</span></li>)}</ol>
        <Link href={`/passport/${code}`} className="mt-3 inline-flex h-10 items-center rounded-md border border-hairline-strong px-4 text-[14px] hover:bg-surface-2">Open and verify the passport</Link></div>
    </Section></>);
}

export function BoilerPage() {
  const [w, setW] = useState(31), [fuel, setFuel] = useState("rice-husk-like"), [price, setPrice] = useState(2), [tph, setTph] = useState(10);
  const F = FUELS[fuel], e = efficiency(F, w / 100), e0 = efficiency(F, 0.2), l = lhvAr(F, w / 100), l0 = lhvAr(F, 0.2);
  const losses = [["Dry flue gas", e.l1], ["Hydrogen in fuel", e.l2], ["Moisture in fuel", e.l3], ["Radiation", e.l4], ["Unburnt", e.l5]] as const;
  const sp = fuelSpend({ tph, lhv: l, eff: e.eff / 100, priceRsKg: price });
  return (<>
    <PageHeader eyebrow="Boiler what-if" title="What does this moisture do to the boiler?">Drag the slider. The numbers come from the same heat-loss method used in energy audits (indirect method), computed in your browser and checked against the Python reference in the tests.</PageHeader>
    <Section><div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
      <div className={card}>
        <label htmlFor="w" className="text-[13px] text-muted-foreground">Fuel moisture, wet basis: <b className="font-mono text-ink">{w} %</b></label>
        <input id="w" type="range" min={10} max={50} value={w} onChange={(e) => setW(+e.target.value)} className="mt-2 w-full accent-[#B45309]" />
        <div className="mt-4 grid grid-cols-3 gap-3 text-[13px]"><label>Fuel<select value={fuel} onChange={(e) => setFuel(e.target.value)} className="mt-1 h-9 w-full rounded-md border border-hairline-strong bg-surface px-1"><option value="rice-husk-like">Rice-husk-like</option><option value="wood-chip-like">Wood-chip-like</option></select></label>
          <label>₹/kg<input type="number" step="0.5" min={0.5} value={price} onChange={(e) => setPrice(+e.target.value || 1)} className="mt-1 h-9 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono" /></label>
          <label>Boiler TPH<input type="number" min={1} value={tph} onChange={(e) => setTph(+e.target.value || 1)} className="mt-1 h-9 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono" /></label></div>
        <dl className="mt-5 space-y-2 text-[15px]"><div className="flex justify-between"><dt className="text-muted-foreground">Energy per kg (LHV)</dt><dd className="font-mono">{l.toFixed(2)} MJ/kg <i className="text-muted-foreground">({((l / l0 - 1) * 100).toFixed(0)} % vs 20 %)</i></dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Efficiency</dt><dd className="font-mono">{e.eff.toFixed(1)} % <i className="text-muted-foreground">({(e.eff - e0.eff).toFixed(1)} pts vs 20 %)</i></dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Fuel per year at this moisture</dt><dd className="font-mono">{Math.round(sp.fuelT).toLocaleString("en-IN")} t · ₹{sp.crore.toFixed(2)} cr</dd></div></dl>
        <div className="mt-3 flex gap-2"><DataTag kind="sim" /><DataTag kind="hypothesis" /></div>
        <p className="mt-3 text-[12px] text-muted-foreground">Illustrative fuel composition, O₂ 7 %, stack 160 °C, national-average steam use. A model, not a site measurement.</p>
      </div>
      <div className={card}><div className="pb-3 text-[13px] text-muted-foreground">Where the fuel energy goes (% of fuel energy)</div>
        <div className="flex h-9 overflow-hidden rounded-md border border-hairline-strong" role="img" aria-label="Loss breakdown"><div style={{ width: `${e.eff}%` }} className="bg-confirmed/80" title="Steam" />{losses.map(([k, v], i) => <div key={k} style={{ width: `${v}%`, opacity: 0.35 + i * 0.12 }} className="bg-brand" title={`${k} ${v.toFixed(1)} %`} />)}</div>
        <ul className="mt-3 grid grid-cols-2 gap-1 text-[13px]"><li><i className="mr-2 inline-block size-2.5 rounded-sm bg-confirmed/80" />Steam {e.eff.toFixed(1)} %</li>{losses.map(([k, v], i) => <li key={k}><i className="mr-2 inline-block size-2.5 rounded-sm bg-brand" style={{ opacity: 0.35 + i * 0.12 }} />{k} {v.toFixed(1)} %</li>)}</ul>
        <table className="mt-5 w-full font-mono text-[12px]"><thead className="text-left text-muted-foreground"><tr><th>moisture</th><th>LHV MJ/kg</th><th>efficiency</th></tr></thead><tbody>{[10, 20, 30, 40, 50].map((m) => <tr key={m} className={m === 20 || m === 40 ? "text-ink" : "text-muted-foreground"}><td>{m} %</td><td>{lhvAr(F, m / 100).toFixed(2)}</td><td>{efficiency(F, m / 100).eff.toFixed(1)} %</td></tr>)}</tbody></table></div>
    </div></Section></>);
}

function Sl({ l, v, set, min, max, step = 1 }: { l: string; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return <label className="block text-[13px] text-muted-foreground">{l}: <b className="font-mono text-ink">{v}</b><input type="range" {...{ min, max, step }} value={v} onChange={(e) => set(+e.target.value)} className="w-full accent-[#B45309]" /></label>;
}
export function AdvisorPage() {
  const [w, setW] = useState(41), [o2, setO2] = useState(6.5), [co, setCo] = useState(120), [fur, setFur] = useState(860), [p, setP] = useState(9.5), [width, setWidth] = useState(6);
  const [unsafe, setUnsafe] = useState(false);
  const base = { o2Target: Math.round((o2 + Math.max(-1, Math.min(1, 0.05 * (w - 24)))) * 10) / 10, feedDeltaPct: Math.round(Math.max(0, Math.min(8, 0.5 * (w - 22))) * 10) / 10 };
  const advice = unsafe ? { o2Target: 2.4, feedDeltaPct: 14 } : base;
  const r = check(advice, { o2, co, furnace: fur, pressure: p, lateValid: true, widthPts: width });
  return (<>
    <PageHeader eyebrow="Advisor · advisory only" title="Advice, with its reasons. Never an order.">FuelLens suggests; the plant decides; a safety shield sits outside every model and names the rule that blocks an unsafe suggestion. The advice rule here is a simple baseline, not a learned policy.</PageHeader>
    <Section><div className="grid gap-4 md:grid-cols-2">
      <div className={`${card} space-y-3`}><div className="text-[13px] text-muted-foreground">Plant state (simulated)</div>
        <Sl l="Fused fuel moisture %" v={w} set={setW} min={10} max={55} /><Sl l="O₂ now %" v={o2} set={setO2} min={2} max={10} step={0.1} /><Sl l="CO ppm" v={co} set={setCo} min={0} max={800} step={10} />
        <Sl l="Furnace °C" v={fur} set={setFur} min={700} max={1050} step={5} /><Sl l="Steam pressure bar" v={p} set={setP} min={6} max={13} step={0.1} /><Sl l="Fuel estimate interval width (pts)" v={width} set={setWidth} min={2} max={20} /></div>
      <div className={card}>
        <div className="flex items-center gap-2 pb-2"><span className="text-[13px] text-muted-foreground">{unsafe ? "Unsafe request" : "Rule-baseline advice"}</span><DataTag kind="sim" /></div>
        <div className="font-mono text-[18px]">O₂ target {advice.o2Target.toFixed(1)} % · feed {advice.feedDeltaPct >= 0 ? "+" : ""}{advice.feedDeltaPct.toFixed(1)} %</div>
        <p className="mt-1 text-[13px] text-muted-foreground">Reason: fuel is {w} % moisture ({w > 30 ? "wetter" : "drier"} than the 24 % design point), so air and feed move {w > 30 ? "up" : "slightly"}.</p>
        <div className={`mt-4 rounded-lg border p-4 ${r.ok ? "border-good/40 bg-good-soft" : "border-risk/40 bg-risk-soft"}`} role="status" aria-live="polite">
          <div className="font-medium">{r.ok ? "Shield: allowed" : "Shield: refused"}</div>{!r.ok && <ul className="mt-1 list-disc pl-5 text-[14px]">{r.violated.map((v) => <li key={v}>{v}</li>)}</ul>}</div>
        <div className="mt-4 flex gap-2"><button type="button" onClick={() => setUnsafe(true)} className="h-10 rounded-md bg-brand px-4 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">Ask for an unsafe setpoint</button><button type="button" onClick={() => setUnsafe(false)} className="h-10 rounded-md border border-hairline-strong px-4 text-[14px] hover:bg-surface-2">Back to the baseline</button></div>
        <p className="mt-3 text-[12px] text-muted-foreground">Bands: O₂ {DEFAULT_BAND.o2Min}–{DEFAULT_BAND.o2Max} %, step ≤ {DEFAULT_BAND.maxO2Step} pt, feed step ≤ {DEFAULT_BAND.maxFeedStepPct} %, pressure {DEFAULT_BAND.pMin}–{DEFAULT_BAND.pMax} bar. Tested with 10,000 random trials: nothing outside a band is accepted.</p></div>
    </div>
    <AdvisorExtras w={w} o2={o2} co={co} fur={fur} p={p} width={width} />
    </Section></>);
}

export function PassportPage({ code }: { code: string }) {
  return (<>
    <PageHeader eyebrow={`Passport · ${code}`} title="The history of one lot, checkable in your browser.">Every event is chained to the one before by SHA-256 over a canonical form. Press Verify. Then break the chain and see exactly where it breaks.</PageHeader>
    <Section><PassportCard code={code} /></Section></>);
}
export function PassportCard({ code }: { code: string }) {
  const [ev, setEv] = useState<PEvent[]>([]), [res, setRes] = useState<{ ok: boolean; brokenAtSeq?: number; head?: string } | null>(null), [tick, setTick] = useState(0), [tampered, setTampered] = useState(false);
  const [src, setSrc] = useState("");
  useEffect(() => { fetch(`/api/passport/${encodeURIComponent(code)}`).then((r) => (r.ok ? r.json() : null)).then(async (j) => { const c: PEvent[] = j?.chain ?? (await passportFor(code)); setSrc(j?.chain ? "stored in the database" : "built in your browser from the simulated scenario"); setEv(c); setRes(null); setTampered(false); }).catch(async () => { setEv(await passportFor(code)); setSrc("built in your browser from the simulated scenario"); }); }, [code]);
  const shown = useMemo(() => tampered ? ev.map((e) => e.seq === 3 ? { ...e, payload: { ...e.payload, tampered: true } } : e) : ev, [ev, tampered]);
  async function verify() { setRes(null); for (let k = 1; k <= shown.length; k++) { setTick(k); await new Promise((r) => setTimeout(r, 140)); } setRes(await verifyChain(code, shown)); }
  return (
    <div className="mx-auto max-w-2xl rounded-sm border border-hairline-strong bg-ash p-6 shadow-[0_1px_0_rgb(9_9_11/.06)]">
      <div className="flex items-baseline justify-between"><div className="font-mono text-[15px] font-semibold">{code}</div><DataTag kind="sim" /></div>
      <div className="mt-1 text-[12px] text-muted-foreground">Chain {src || "loading"}</div>
      <ol className="mt-4 space-y-1.5 font-mono text-[12.5px]">{shown.map((e) => <li key={e.seq} className={`flex gap-2 ${tick >= e.seq || res ? "" : "opacity-40"} ${res && !res.ok && res.brokenAtSeq === e.seq ? "text-risk" : ""}`}><span className="w-5">{e.seq}.</span><span className="w-36">{e.type}</span><span className="text-muted-foreground">{e.hash.slice(0, 10)}…{e.hash.slice(-4)}</span>{res && !res.ok && res.brokenAtSeq === e.seq && <b>◄ chain breaks here</b>}</li>)}</ol>
      <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={verify} disabled={!ev.length} className="h-10 rounded-md bg-brand disabled:opacity-50 px-4 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">Verify</button>
        <button type="button" onClick={() => { setTampered((t) => !t); setRes(null); setTick(0); }} className="h-10 rounded-md border border-hairline-strong px-4 text-[14px] hover:bg-surface-2">{tampered ? "Restore the chain" : "Break the chain"}</button>
        {res?.ok && <span role="status" className="stamp-in inline-flex items-center rounded-full border-2 border-stamp px-3 py-1 font-mono text-[12px] font-semibold text-stamp">CHAIN INTACT · {ev.length} events</span>}
        {res && !res.ok && <span role="status" className="font-mono text-[12.5px] text-risk">No seal. Event {res.brokenAtSeq} does not match its hash.</span>}</div>
      {res?.ok && <p className="mt-3 break-all font-mono text-[11.5px] text-muted-foreground">head {res.head}</p>}
      <p className="mt-4 text-[12px] text-muted-foreground">Independent check in a terminal: <code>node tools/verify.mjs chain.json</code> (node:crypto only, no app code). The tests prove both implementations agree.</p></div>);
}

export function VerifyPage() {
  const [code, setCode] = useState(DEMO_LOT);
  return (<><PageHeader eyebrow="Verify" title="Verify a passport in your browser.">Open any lot code. The page recomputes every hash itself.</PageHeader>
    <Section><div className="flex flex-wrap items-center gap-3"><input aria-label="Lot code" value={code} onChange={(e) => setCode(e.target.value.trim())} className="h-11 w-72 rounded-md border border-hairline-strong bg-surface px-3 font-mono text-[14px]" />
      {[DEMO_LOT, "LOT-SIM-0010", "LOT-SIM-0020"].map((c) => <button key={c} type="button" onClick={() => setCode(c)} className="h-8 rounded-sm border border-hairline-strong px-2 font-mono text-[12px] hover:bg-surface-2">{c}</button>)}</div>
      <div className="mt-6"><PassportCard code={code} /></div></Section></>);
}

function AdvisorExtras({ w, o2, co, fur, p, width }: { w: number; o2: number; co: number; fur: number; p: number; width: number }) {
  const [w2, setW2] = useState(18), [target, setTarget] = useState(26), [ash, setAsh] = useState(20), [foul, setFoul] = useState(0.2);
  const plan = planO2(w, { o2, co, furnace: fur, pressure: p, lateValid: true, widthPts: width }), bl = blendForMoisture(w, w2, target), risk = slagRisk({ ashDryPct: ash, furnaceC: fur, fouling: foul });
  return (<div className="mt-4 grid gap-4 md:grid-cols-3">
    <div className={card}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Model-based O₂ planner <DataTag kind="sim" /></div>
      {plan ? <><div className="mt-2 font-mono text-[22px]">O₂ target {plan.o2.toFixed(1)} %</div><div className="font-mono text-[12.5px] text-muted-foreground">predicted efficiency {plan.eff.toFixed(1)} % at {w} % moisture</div></> : <div className="mt-2 text-[14px] text-risk">No safe target: the shield blocks every option in this state.</div>}
      <p className="mt-2 text-[12px] text-muted-foreground">Picks the lowest-loss O₂ the shield allows using the heat-loss model. It is a planner on a physics model, not reinforcement learning.</p></div>
    <div className={card}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Slag risk (documented prior, not trained) <DataTag kind="hypothesis" /></div>
      <div className="mt-2 font-mono text-[22px]">{(risk * 100).toFixed(1)} %</div>
      <label className="mt-1 block text-[12px] text-muted-foreground">Ash in dry fuel {ash} %<input type="range" min={1} max={30} value={ash} onChange={(e) => setAsh(+e.target.value)} className="w-full accent-[#B45309]" /></label>
      <label className="block text-[12px] text-muted-foreground">Fouling index {foul.toFixed(1)}<input type="range" min={0} max={1} step={0.1} value={foul} onChange={(e) => setFoul(+e.target.value)} className="w-full accent-[#B45309]" /></label>
      <p className="mt-1 text-[12px] text-muted-foreground">Rises with ash, furnace temperature ({fur} °C) and fouling. Coefficients are a stated prior; no plant data trained them.</p></div>
    <div className={card}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Blend advisor <DataTag kind="sim" /></div>
      <div className="mt-1 grid grid-cols-2 gap-2 text-[12px] text-muted-foreground"><label>Dry lot moisture %<input type="number" value={w2} onChange={(e) => setW2(+e.target.value)} className="mt-1 h-8 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono text-ink" /></label><label>Target moisture %<input type="number" value={target} onChange={(e) => setTarget(+e.target.value)} className="mt-1 h-8 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono text-ink" /></label></div>
      <div className="mt-2 font-mono text-[18px]">{bl.reachable ? `${(bl.share2 * 100).toFixed(0)} % dry lot` : "target not reachable"}</div>
      <div className="font-mono text-[12.5px] text-muted-foreground">mix {bl.w.toFixed(1)} % moisture · {bl.lhv.toFixed(1)} MJ/kg · wet lot at {w} %</div></div>
  </div>);
}
