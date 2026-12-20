"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader, Section, DataTag } from "@/components/kit";
import { LOTS, STEPS } from "./data";
import { fuelSpend } from "@/lib/core/fuelmodel";
import { onlineAci } from "@/lib/core/conformal";
import { qualityGate } from "@/lib/core/gate";
import { Gauge } from "@/components/ui/x21/gauge";
import { Milestones } from "@/components/ui/x21/milestones";
import V from "@/content/data/vision.json";
import R from "@/content/data/response.json";
import AB from "@/content/data/ablation.json";
import { PROOFS } from "@/content/proofs";

const card = "rounded-xl border border-hairline bg-surface p-5";
const fin = STEPS[STEPS.length - 1];
const mae = (a: { mean: number }[]) => a.reduce((s, v, i) => s + Math.abs(v.mean - LOTS[i].w_true), 0) / a.length;
const rawMae = LOTS.reduce((s, l) => s + Math.abs(l.cam - l.w_true), 0) / LOTS.length;
const GH = "https://github.com/Abhishek222983101/fuellens/blob/main";

export function BusinessPage() {
  const [tph, setTph] = useState(20), [price, setPrice] = useState(6.5), [save, setSave] = useState(1.5), [kind, setKind] = useState<"pellet" | "raw">("pellet");
  const o = kind === "pellet" ? { lhv: 16, eff: 0.8 } : { lhv: 12, eff: 0.75 };
  const sp = fuelSpend({ tph, ...o, priceRsKg: price }), yr = sp.rs * (save / 100), cost1 = 1.5e5 + 12 * 12000;
  const tiers = [["Observe", "Fuel Radar, passport, supplier scorecard, station kit", "₹1.2–1.8 L kit + ₹10–15k / month"], ["Advise", "+ slag forecast, air/feed advice, blend advisor", "+ ₹10k / month, or 10–20 % of verified saving"], ["Evidence", "+ CCTS evidence pack, sampling-plan support, auditor access", "+ ₹10–15k / month"], ["OEM module", "Embedded in an EDGE-Live-style platform", "per connected boiler licence"]];
  const rows = [["Thermax EDGE Live", "no", "partial", "no", "no", "no"], ["Forbes Marshall EverSense", "no", "no", "no", "no", "no"], ["Yield Dynamics TC-APC", "no", "yes", "no", "no", "no"], ["NIR / X-ray analysers", "yes (certified)", "no", "n/a", "n/a", "partial"], ["FuelLens (prototype)", "yes (± interval)", "yes (TCN, simulated data)", "yes", "model interval", "yes"]];
  return (<>
    <PageHeader eyebrow="Business" title="Value per boiler, and what we would charge.">Every price on this page is a hypothesis to test in customer interviews. The fuel arithmetic is derived from published inputs and is linear in boiler size.</PageHeader>
    <Section>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className={`${card} space-y-3`}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">ROI calculator <DataTag kind="hypothesis" /></div>
          <label className="block text-[13px] text-muted-foreground">Boiler size: <b className="font-mono text-ink">{tph} TPH</b><input type="range" min={5} max={100} value={tph} onChange={(e) => setTph(+e.target.value)} className="w-full accent-[#B45309]" /></label>
          <label className="block text-[13px] text-muted-foreground">Fuel price: <b className="font-mono text-ink">₹{price}/kg</b><input type="range" min={1} max={9} step={0.5} value={price} onChange={(e) => setPrice(+e.target.value)} className="w-full accent-[#B45309]" /></label>
          <label className="block text-[13px] text-muted-foreground">Fuel saving from fuel-aware operation: <b className="font-mono text-ink">{save} %</b><input type="range" min={0.5} max={3} step={0.5} value={save} onChange={(e) => setSave(+e.target.value)} className="w-full accent-[#B45309]" /></label>
          <div className="flex gap-2 text-[13px]">{(["pellet", "raw"] as const).map((k) => <button key={k} type="button" onClick={() => { setKind(k); setPrice(k === "pellet" ? 6.5 : 2); }} className={`h-8 rounded-sm border px-3 ${kind === k ? "border-brand text-brand" : "border-hairline-strong"}`}>{k === "pellet" ? "Pellets (16 MJ/kg, 80 %)" : "Raw agro-residue (12 MJ/kg, 75 %)"}</button>)}</div></div>
        <div className={card}><dl className="space-y-3 text-[15px]">
          <div className="flex justify-between"><dt className="text-muted-foreground">Steam per year (national mean use)</dt><dd className="font-mono">{Math.round(sp.steamT).toLocaleString("en-IN")} t</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Fuel per year</dt><dd className="font-mono">{Math.round(sp.fuelT).toLocaleString("en-IN")} t</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Fuel spend</dt><dd className="font-mono">₹{sp.crore.toFixed(2)} crore</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">1 % saving</dt><dd className="font-mono">₹{sp.lakhPerPct.toFixed(1)} lakh / year</dd></div>
          <div className="flex justify-between border-t border-hairline pt-3"><dt>Saving at {save} %</dt><dd className="font-mono text-[20px] text-brand">₹{(yr / 1e5).toFixed(1)} lakh / year</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Year-one cost (kit ₹1.5 L + ₹12k/month, hypothesis)</dt><dd className="font-mono">₹{(cost1 / 1e5).toFixed(1)} lakh</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Fuel saving alone covers it?</dt><dd className={`font-mono ${yr >= cost1 ? "text-good" : "text-warn"}`}>{yr >= cost1 ? "yes, in year one" : `no (${(cost1 / yr).toFixed(1)} yr)`}</dd></div></dl>
          <p className="mt-3 text-[12px] text-muted-foreground">Small boilers on cheap raw fuel do not pay back on fuel alone. The case is strongest for ≥ 20 TPH, purchased pellets, and mixed coal + biomass plants. Other value (supplier disputes, slag outages, carbon evidence) is not included.</p></div>
      </div>
      <h2 className="mt-12 font-display text-[28px]">Pricing tiers <DataTag kind="hypothesis" /></h2>
      <div className="mt-4 grid gap-4 md:grid-cols-4">{tiers.map(([n, d, p]) => <div key={n} className={card}><div className="font-display text-[22px]">{n}</div><p className="mt-1 text-[13.5px] text-muted-foreground">{d}</p><div className="mt-3 font-mono text-[12.5px]">{p}</div></div>)}</div>
      <h2 className="mt-12 font-display text-[28px]">Where we stand against what exists</h2>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[13.5px]"><thead className="text-muted-foreground"><tr><th className="py-2">Product</th><th>Fuel estimate before burn</th><th>Fuel from boiler response</th><th>Camera self-calibrates</th><th>Calibrated intervals</th><th>Evidence ledger</th></tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className={`border-t border-hairline ${r[0].startsWith("FuelLens") ? "bg-brand-soft" : ""}`}>{r.map((c, i) => <td key={i} className="py-2 pr-3">{c}</td>)}</tr>)}</tbody></table></div>
      <p className="mt-3 max-w-3xl text-[13px] text-muted-foreground">Where we lose: certified analyser accuracy, installed base, service network, supervisory control. Boiler-response fuel sensing is published and sold by others; our contribution is the early + late fusion, the self-calibration and the evidence ledger. Sources: <a className="underline" href={`${GH}/docs/01-BUSINESS/RESEARCH.md`}>research fact base</a>.</p>
    </Section></>);
}

const ST = { proven: ["Proven", "text-good border-good/40"], simulated: ["Simulated", "text-sim border-hairline-strong"], evaluation: ["In evaluation", "text-estimate border-estimate/40"], future: ["Not done yet", "text-muted-foreground border-hairline-strong"] } as const;
export function ProofsPage() {
  const [f, setF] = useState<string>("all");
  const rows = PROOFS.filter((p) => f === "all" || p.status === f), n = PROOFS.filter((p) => p.status === "proven").length;
  return (<>
    <PageHeader eyebrow="Proofs" title="Every claim opens something real.">{n} of {PROOFS.length} claims are proven by code that runs or a test that passes. The rest are labelled simulated or not done yet. Nothing is hidden.</PageHeader>
    <Section><div className="flex flex-wrap gap-2 pb-4 text-[13px]">{["all", "proven", "simulated", "future"].map((k) => <button key={k} onClick={() => setF(k)} className={`h-8 rounded-sm border px-3 ${f === k ? "border-brand text-brand" : "border-hairline-strong"}`}>{k === "all" ? "All" : ST[k as keyof typeof ST][0]}</button>)}</div>
      <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">{rows.map((p) => <li key={p.id} className="grid gap-2 p-4 md:grid-cols-[60px_1fr_auto]"><span className="font-mono text-[13px] text-muted-foreground">{p.id}</span>
        <div><div className="text-[15px]">{p.claim}</div><div className="text-[13px] text-muted-foreground">{p.what}{p.note ? ` ${p.note}` : ""}</div><div className="mt-2 flex flex-wrap gap-2">{p.links.map((l) => l.href.startsWith("http") ? <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="rounded-sm border border-hairline-strong px-2 font-mono text-[11.5px] text-stamp hover:bg-brand-soft">{l.label} ↗</a> : <Link key={l.label} href={l.href} className="rounded-sm border border-hairline-strong px-2 font-mono text-[11.5px] text-stamp hover:bg-brand-soft">{l.label}</Link>)}</div></div>
        <span className={`h-fit rounded-sm border px-2 font-mono text-[11.5px] ${ST[p.status][1]}`}>{ST[p.status][0]}</span></li>)}</ul></Section></>);
}

export function ModelPage() {
  const aci = onlineAci(fin.camera.map((c) => c.mean), LOTS.map((l) => l.w_true), 0.1, 0.03, 6);
  const rows = [["Fuel physics (heat-loss method)", "Built", "Parity test vs Python reference, ±0.05 pt; ROI arithmetic test"], ["Fuel Twin v1 (ODE boiler, randomised dynamics)", "Built, simulated", "ml/fuelsim/twin_v1.py, seeded, labelled SIMULATED"], ["Camera readings in the demo", "Simulated", "truth + noise + an injected +6 pt drift (the real vision baseline is the card above)"], ["Boiler-response model (TCN, GBM, physics baseline)", "Trained on simulated data", "Fuel Twin v1 episodes only; never seen a real boiler. Table above"], ["Delay-aware fusion + self-calibration + guard", "Built", "tests/core.test.ts: drift recovery, guard, fused vs single"], ["Conformal intervals (split + ACI)", "Built; validated on real vision data", "90 % in-domain, 72 % on an unseen source (target missed); ACI 94 % on the simulated stream"], ["Vision model (MobileNetV2, runs in your browser on /try)", "Baseline trained, weak", "real wood-chip images; targets missed; ONNX parity 7e-8; no Indian-fuel data"], ["Safety shield, planner, blend advisor", "Built", "10,000 random trials; planner is a heat-loss-model optimiser, not RL; slag risk is a documented prior, not trained"], ["Passport chain, database, signed ingest", "Built", "stored in Neon with an append-only trigger; tamper located at the exact event; ingest rejects are quarantined; 4 tests hit the live DB"]];
  return (<>
    <PageHeader eyebrow="Model card" title="What is trained, what is simulated, what is not done.">Everything below runs in your browser from a simulated scenario of 24 lots. No real plant data is involved.</PageHeader>
    <Section>
      <div className="grid gap-4 md:grid-cols-4">{[["Camera, raw", rawMae], ["Camera, self-corrected", mae(fin.camera)], ["Boiler-only (learned)", mae(fin.boilerOnly)], ["Fused", mae(fin.fused)]].map(([k, v]) => <div key={k as string} className={card}><div className="text-[13px] text-muted-foreground">{k as string}: mean error</div><div className="font-mono text-[26px]">{(v as number).toFixed(2)} pts</div><DataTag kind="sim" /></div>)}</div>
      <p className="mt-4 max-w-3xl text-[14px] text-muted-foreground">Reading the numbers honestly: the self-correction roughly halves the camera error after the injected drift. With the learned boiler model the fused estimate is slightly better than boiler-only, and the camera answers about 22 minutes earlier and stays calibrated without lab trips. All of this is on simulated data.</p>
      <div className={`${card} mt-6`}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Fusion ablations on the simulated scenario <DataTag kind="sim" /></div>
        <div tabIndex={0} role="region" aria-label="Ablation table" className="mt-2 overflow-x-auto"><table className="w-full min-w-[480px] text-left font-mono text-[12.5px]"><thead className="text-muted-foreground"><tr><th>variant</th><th>error, all lots (pts)</th><th>error, drifted lots (pts)</th></tr></thead><tbody>{AB.map((a) => <tr key={a.variant} className="border-t border-hairline"><td className="py-1.5">{a.variant}</td><td>{a.fused_all.toFixed(2)}</td><td>{a.fused_drifted.toFixed(2)}</td></tr>)}</tbody></table></div>
        <p className="mt-2 max-w-3xl text-[13px] text-muted-foreground">Removing the delay-aware kernel or the self-calibration hurts; on the drifted lots boiler-only is marginally better than the full system. Full hypothesis results: <a className="underline" href={`${GH}/docs/04-DELIVERY/EVAL-RESULTS.md`}>EVAL-RESULTS.md</a>.</p></div>
      <div className={`${card} mt-6`}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Learned boiler-response models, simulated episodes (Fuel Twin v1) <DataTag kind="sim" /></div>
        <div tabIndex={0} role="region" aria-label="Response model table" className="mt-2 overflow-x-auto"><table className="w-full min-w-[560px] text-left font-mono text-[12.5px]"><thead className="text-muted-foreground"><tr><th>model</th><th>in-range error (pts)</th><th>stress error (pts)</th><th>90 % coverage in / stress</th></tr></thead><tbody>{Object.entries(R.models).map(([k, m]) => <tr key={k} className={`border-t border-hairline ${k === R.best ? "text-ink" : "text-muted-foreground"}`}><td className="py-1.5">{k}{k === R.best ? " (used)" : ""}</td><td>{m.in_range.mae.toFixed(2)}</td><td>{m.stress.mae.toFixed(2)}</td><td>{(m.in_range.coverage90 * 100).toFixed(0)} % / {(m.stress.coverage90 * 100).toFixed(0)} %</td></tr>)}</tbody></table></div>
        <p className="mt-3 max-w-3xl text-[13.5px] text-muted-foreground">Trained on 200 randomised twin episodes; tested on unseen episodes and on a stress set with transport delay and noise outside the training range. The twin is cleaner than a real plant, so these errors are optimistic; a plant pilot is the real test.</p></div>
      <div className={`${card} mt-6 border-warn/40`}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Vision baseline on real images: WoodChip-MC, wood chips, oven-dry labels <DataTag kind="lab" /></div>
        <div className="mt-2 grid gap-4 md:grid-cols-4">{[["In-domain error", `${V.in_domain_test.mae.toFixed(1)} pts`, `guessing the mean: ${V.mean_predictor_mae_in_domain.toFixed(1)}`], ["In-domain R²", V.in_domain_test.r2.toFixed(2), "target not met (goal ≤ 5 pts)"], ["Unseen-source error", `${V.cross_source_test.mae.toFixed(1)} pts`, `R² ${V.cross_source_test.r2.toFixed(2)}; goal ≤ 8 pts, not met`], ["90 % interval coverage", `${(V.coverage_in_domain * 100).toFixed(0)} % / ${(V.coverage_cross_source * 100).toFixed(0)} %`, "in-domain / unseen source"]].map(([k, v, s]) => <div key={k}><div className="text-[12.5px] text-muted-foreground">{k}</div><div className="font-mono text-[22px]">{v}</div><div className="text-[12px] text-muted-foreground">{s}</div></div>)}</div>
        <p className="mt-3 max-w-3xl text-[13.5px] text-muted-foreground">An 8-epoch CPU baseline, untuned, on public wood-chip images with one test split by container and one by source. It beats guessing the average in-domain, barely beats it on an unseen source, and the conformal interval under-covers (72 % against 90 %) when the source shifts. This is exactly the generalisation risk our plan flagged. It says nothing about Indian husk, which has no labelled images yet. Reproduce: <code>bash ml/vision/run.sh</code>.</p></div>
      <div className={`${card} mt-6`}><div className="flex items-center gap-2 text-[13px] text-muted-foreground">Conformal intervals with adaptive coverage (camera branch) <DataTag kind="sim" /></div>
        <div className="mt-1 font-mono text-[22px]">coverage {(aci.coverage * 100).toFixed(0)} % at a 90 % target · mean width {aci.meanWidth.toFixed(1)} pts · {aci.intervals.length} lots scored</div>
        <p className="mt-2 max-w-3xl text-[13.5px] text-muted-foreground">Online split conformal with ACI over the corrected camera estimate. It uses the simulated truth as a stand-in for oven samples, so it shows the method works, not that real coverage is achieved. Few lots means a coarse number; real coverage needs real oven-labelled lots.</p></div>
      <div className="mt-8 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[14px]"><thead className="text-muted-foreground"><tr><th className="py-2">Component</th><th>State</th><th>Evidence</th></tr></thead><tbody>{rows.map(([a, b, c]) => <tr key={a} className="border-t border-hairline"><td className="py-2 pr-4">{a}</td><td className={`pr-4 font-mono text-[12.5px] ${b.startsWith("Not") ? "text-risk" : b.includes("imulated") ? "text-sim" : "text-good"}`}>{b}</td><td className="text-muted-foreground">{c}</td></tr>)}</tbody></table></div>
    </Section></>);
}

export function RoadmapPage() {
  const cols: [string, string, string[]][] = [["Built", "good", ["App shell, five demo roles, Vercel + Neon", "Fuel physics + what-if, parity-tested", "Fuel Twin v1 (ODE), learned boiler-response models", "Delay-aware fusion, self-calibration, guard, ablations", "Signed ingest into Neon, append-only passports, verifier", "Safety shield, planner, blend advisor", "Vision baseline + in-browser /try with quality gate", "Python fusion reference with parity vectors", "ROI, supplier and evidence-pack pages"]], ["Simulated", "sim", ["Boiler signals and the demo scenario", "Camera readings and drift in the demo", "Boiler-response models are trained on simulated episodes only", "Supplier and plant data"]], ["Rig (not built)", "warn", ["Fuel Station: camera box, scale, probe", "Hot-water boiler emulator (safety logic is written and tested natively)", "Oven-labelled Indian-fuel dataset", "Firmware flashed and the safety sheet run on hardware"]], ["Future", "muted-foreground", ["Vision model on Indian residues and a better baseline", "Real boiler data for the response models", "Shadow-mode plant pilot", "Learned slag forecaster, supervised advice", "EDGE Live module, evidence accepted by a verifier"]]];
  return (<><PageHeader eyebrow="Roadmap" title="Built. Simulated. On the rig. Future.">Nothing here is faked. The four columns are the honest state of the project today.</PageHeader>
    <Section><div className="grid gap-4 md:grid-cols-4">{cols.map(([t, c, items]) => <div key={t} className={card}><div className={`font-display text-[22px] text-${c}`}>{t}</div><ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">{items.map((x) => <li key={x}>· {x}</li>)}</ul></div>)}</div></Section>
    <Section><h2 className="mb-6 font-display text-[26px]">The path from here</h2>
      <Milestones items={[
        { tag: "Done", state: "done", title: "Software prototype", desc: "Fusion, calibration, passports, signed ingest, advisor, in-browser model. Tested; simulated boiler." },
        { tag: "Next", state: "next", title: "Indian-fuel dataset", desc: "Photograph and oven-dry rice husk, bagasse, groundnut shell and wood chips from real supplier lots. The data this project lacks most." },
        { tag: "Then", state: "later", title: "Fuel Station + boiler emulator", desc: "Camera box, scale and probe on a hot-water boiler emulator; the safety logic is already written and tested." },
        { tag: "Then", state: "later", title: "Shadow-mode plant pilot", desc: "Read-only on a real biomass boiler: compare FuelLens against lab samples before any advice is shown." },
        { tag: "Later", state: "later", title: "Supervised advice and evidence", desc: "Operator-approved advice, and passports a verifier can accept as evidence." },
      ]} /></Section></>);
}

export function HowPage({ slug }: { slug: string }) {
  const S: Record<string, [string, string, string[]]> = {
    station: ["The station", "A camera, a scale and a quality gate at the feed point.", ["Eight images with the tray shaken between shots, under fixed light", "The gate rejects blurred, saturated, empty or foreign-object frames and says why", "Weight and images are hashed and signed, with a strictly increasing sequence number", "A local model gives type and moisture with an interval, offline if needed"]],
    fusion: ["The fusion", "The camera is early but drifts. The boiler is late but truthful. Fuse them.", ["Camera: y = α + β·w. Boiler: y(t) = Σ ρₖ(t)·wₖ, where ρ is the transport-delay kernel", "The posterior over every lot is an exact Gaussian (Bayesian deconvolution)", "Self-calibration fits α, β from boiler-only estimates on fully confirmed lots, with a pin to (0, 1)", "Guard: if the boiler disagrees with an oven sample by more than 3σ, calibration freezes"]],
    passport: ["The passport", "A hash chain per lot that anyone can verify.", ["Each event: canonical JSON, then SHA-256 over the previous hash and the event", "Verify recomputes the chain in your browser; a second script uses only node:crypto", "Edit any byte and the first broken event is named", "Estimates are ranges; simulated values are tagged"]],
  };
  const [t, d, steps] = S[slug] ?? S.station;
  return (<><PageHeader eyebrow="How it works" title={t}>{d}</PageHeader><Section><ol className="max-w-2xl space-y-3">{steps.map((s, i) => <li key={s} className={`${card} text-[15px]`}><span className="mr-2 font-mono text-brand">{i + 1}</span>{s}</li>)}</ol>
    <div className="mt-6 flex gap-3"><Link href="/live" className="inline-flex h-10 items-center rounded-md bg-brand px-4 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">See it live</Link><Link href="/proofs" className="inline-flex h-10 items-center rounded-md border border-hairline-strong px-4 text-[14px] hover:bg-surface-2">Proofs</Link></div></Section></>);
}

export function DocsPage() {
  return (<><PageHeader eyebrow="Docs" title="The signed ingest contract (design).">Built and tested against the live database: forged, replayed, gapped, stale and oversized readings are rejected and quarantined; good readings are stored and chained into the passport.</PageHeader>
    <Section><pre className="overflow-x-auto rounded-xl border border-hairline bg-surface-2 p-5 font-mono text-[12.5px] leading-relaxed">{`POST /api/device/ingest        (verifies, stores, appends a passport event; rejects are quarantined)
{ "station": "S-RIG", "seq": 1042, "ts": "2027-03-01T10:15:00Z", "lot": "LOT-...",
  "weight_g": 1180000, "image_hashes": ["…"], "gate": {"sharp":true,"occupied":true},
  "early": {"kind":"estimate","median":31.2,"lo":27.0,"hi":35.5,"level":0.9},
  "sig": HMAC-SHA256(secret, canonical(body without sig)) }
checks: size → schema → station active → ts ±300 s → seq == last+1 → constant-time HMAC → store or quarantine`}</pre>
    <p className="mt-4 text-[14px] text-muted-foreground">Passport canonicalisation and hashing are implemented and tested today (<a className="underline" href={`${GH}/apps/web/src/lib/core/passport.ts`}>passport.ts</a>, <a className="underline" href={`${GH}/tools/verify.mjs`}>verify.mjs</a>).</p></Section></>);
}

export function StatusPage() {
  const rows: [string, string, "live" | "future"][] = [["Web app", "running", "live"], ["Scenario data", "simulated, 24 lots", "live"], ["Database-backed ingest", "built, live", "live"], ["Vision model", "baseline, runs in /try", "live"], ["Rig hardware", "not built", "future"]];
  return (<><PageHeader eyebrow="Status" title="What is running right now.">Honest and short.</PageHeader><Section><ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">{rows.map(([a, b, k]) => <li key={a} className="flex items-center justify-between px-4 py-3 text-[15px]"><span>{a}</span><span className="flex items-center gap-3 text-muted-foreground">{b}<DataTag kind={k} /></span></li>)}</ul></Section></>);
}

type Try = { gate: { ok: boolean; reasons: string[]; metrics: { sharpness: number; meanGray: number; saturatedFrac: number } }; pred?: number; ms?: number; img: string };
let ortLoad: Promise<unknown> | null = null;
const loadOrt = () => (ortLoad ??= new Promise((res, rej) => { const s = document.createElement("script"); s.src = "/ort/ort.wasm.min.js"; s.onload = () => res((window as unknown as { ort: unknown }).ort); s.onerror = () => rej(new Error("could not load the runtime")); document.head.appendChild(s); }));
export function TryPage() {
  const [r, setR] = useState<Try | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function run(file: File) {
    setBusy(true); setErr(""); setR(null);
    try {
      const bmp = await createImageBitmap(file), cv = document.createElement("canvas"), g2 = document.createElement("canvas");
      cv.width = cv.height = 224; cv.getContext("2d")!.drawImage(bmp, 0, 0, 224, 224);
      const gw = Math.min(160, bmp.width), gh = Math.round((gw * bmp.height) / bmp.width); g2.width = gw; g2.height = gh; g2.getContext("2d")!.drawImage(bmp, 0, 0, gw, gh);
      const gate = qualityGate(g2.getContext("2d")!.getImageData(0, 0, gw, gh).data, gw, gh), img = cv.toDataURL("image/jpeg", 0.8);
      if (!gate.ok) { setR({ gate, img }); return; }
      const px = cv.getContext("2d")!.getImageData(0, 0, 224, 224).data, f = new Float32Array(3 * 224 * 224), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
      for (let i = 0; i < 224 * 224; i++) for (let c = 0; c < 3; c++) f[c * 224 * 224 + i] = (px[i * 4 + c] / 255 - mean[c]) / std[c];
      const ort = (await loadOrt()) as { env: { wasm: { wasmPaths: string; numThreads: number } }; InferenceSession: { create: (u: string, o: object) => Promise<{ run: (x: object) => Promise<Record<string, { data: Float32Array }>> }> }; Tensor: new (t: string, d: Float32Array, s: number[]) => object };
      ort.env.wasm.wasmPaths = "/ort/"; ort.env.wasm.numThreads = 1;
      const t0 = performance.now(), sess = await ort.InferenceSession.create("/models/vision-v1.onnx", { executionProviders: ["wasm"] });
      const out = await sess.run({ input: new ort.Tensor("float32", f, [1, 3, 224, 224]) });
      setR({ gate, img, pred: Math.min(100, Math.max(0, out.moisture01.data[0] * 100)), ms: performance.now() - t0 });
    } catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(false); }
  }
  const q = V.conformal_halfwidth_pts_90;
  return (<><PageHeader eyebrow="Try a photo" title="Type and moisture, with an interval.">The model runs in your browser; the photo never leaves your device. It was trained on public wood-chip images, so treat the answer as a demonstration, not a measurement of Indian fuel.</PageHeader>
    <Section><div className="grid gap-4 md:grid-cols-2">
      <div className={card}><label htmlFor="img" className="text-[13px] text-muted-foreground">Choose a photo of fuel on a plain tray, under even light</label>
        <input id="img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && run(e.target.files[0])} className="mt-2 block w-full text-[14px] file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-brand file:px-4 file:text-brand-ink" />
        {busy && <p role="status" className="mt-3 text-[14px] text-muted-foreground">Running the quality gate and the model…</p>}{err && <p role="alert" className="mt-3 text-[14px] text-risk">{err}</p>}
        <p className="mt-4 text-[12px] text-muted-foreground">Quality gate: rejects blurred, dark or clipped photos and says why (thresholds are starting points). SVG and other formats are refused.</p></div>
      <div className={card}>{r ? <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={r.img} alt="Your photo, resized" className="mb-3 h-32 w-32 rounded-md border border-hairline object-cover" />
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">Quality gate: <b className={r.gate.ok ? "text-good" : "text-risk"}>{r.gate.ok ? "passed" : "rejected"}</b></div>
        {!r.gate.ok && <ul role="alert" className="mt-1 list-disc pl-5 text-[14px] text-risk">{r.gate.reasons.map((x) => <li key={x}>{x}</li>)}</ul>}
        {r.pred != null && <><Gauge value={r.pred} label="Moisture, wet basis" threshold={40} className="mx-auto mt-3 w-[250px]" /><div className="mt-3 font-mono text-[30px]">{r.pred.toFixed(0)} % <span className="text-[14px] text-muted-foreground">[{Math.max(0, r.pred - q).toFixed(0)}–{Math.min(100, r.pred + q).toFixed(0)}]</span></div><div className="mt-1 flex gap-2"><DataTag kind="estimate" /></div>
          <p className="mt-3 text-[13px] text-muted-foreground">Moisture, wet basis, with a 90 % interval of ±{q.toFixed(0)} pts. On held-out wood-chip images the model error was {V.in_domain_test.mae.toFixed(1)} pts, and {V.cross_source_test.mae.toFixed(1)} pts on an unseen source; the interval covered {(V.coverage_in_domain * 100).toFixed(0)} % in-domain and only {(V.coverage_cross_source * 100).toFixed(0)} % on the unseen source. Inference {r.ms!.toFixed(0)} ms in your browser.</p></>}
      </> : <p className="text-[14px] text-muted-foreground">Your result appears here.</p>}</div>
    </div></Section></>);
}
