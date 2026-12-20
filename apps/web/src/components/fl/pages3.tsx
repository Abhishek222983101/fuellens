"use client";
import { useMemo, useState } from "react";
import { PageHeader, Section, DataTag } from "@/components/kit";
import { LOTS, STEPS } from "./data";
import { FUELS, lhvAr } from "@/lib/core/fuelmodel";

const card = "rounded-xl border border-hairline bg-surface p-5";
const fin = STEPS[STEPS.length - 1];
const kgOf = (i: number) => 1200 + (i % 5) * 140;
const supplierOf = (i: number) => (i >= 8 && i <= 14 ? "SUP-03" : i % 2 ? "SUP-02" : "SUP-01");
const download = (name: string, text: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); };
const Num = ({ l, v, set, step = 1, min = 0 }: { l: string; v: number; set: (n: number) => void; step?: number; min?: number }) => <label className="block text-[13px] text-muted-foreground">{l}<input type="number" {...{ step, min }} value={v} onChange={(e) => set(+e.target.value)} className="mt-1 h-9 w-full rounded-md border border-hairline-strong bg-surface px-2 font-mono text-ink" /></label>;

export function SupplierPage({ id }: { id: string }) {
  const [thr, setThr] = useState(25), [pct, setPct] = useState(1), [price, setPrice] = useState(6.5), [claim] = useState(22);
  const rows = useMemo(() => LOTS.map((l, i) => ({ i, code: l.code, kg: kgOf(i), f: fin.fused[i] })).filter((r) => supplierOf(r.i) === id), [id]);
  const over = (m: number) => Math.max(0, m - thr), pen = (m: number) => (r: { kg: number }) => r.kg * price * over(m) * (pct / 100);
  const penLo = rows.reduce((s, r) => s + pen(r.f.lo)(r), 0), penMid = rows.reduce((s, r) => s + pen(r.f.mean)(r), 0), kgTot = rows.reduce((s, r) => s + r.kg, 0);
  const csv = () => download(`${id}-evidence.csv`, "lot,kg,declared_moisture_pct,fused_moisture_pct,lo90,hi90,tag\n" + rows.map((r) => [r.code, r.kg, claim, r.f.mean.toFixed(1), r.f.lo.toFixed(1), r.f.hi.toFixed(1), "simulated"].join(",")).join("\n"));
  return (<>
    <PageHeader eyebrow={`Supplier · ${id}`} title="Delivered quality, with evidence.">Claims against measured moisture for every lot from this supplier, and a penalty calculator for the clause you type. All lots are simulated.</PageHeader>
    <Section>
      <div className="mb-4 flex flex-wrap gap-2"><DataTag kind="sim" />{["SUP-01", "SUP-02", "SUP-03"].map((s) => <a key={s} href={`/supplier/${s}`} className={`rounded-sm border px-2 font-mono text-[12px] ${s === id ? "border-brand text-brand" : "border-hairline-strong"}`}>{s}</a>)}</div>
      <div className="grid gap-4 md:grid-cols-[1.5fr_1fr]">
        <div className={card}><div tabIndex={0} role="region" aria-label="Supplier lots" className="overflow-x-auto"><table className="w-full min-w-[480px] text-left font-mono text-[12.5px]"><thead className="text-muted-foreground"><tr><th>lot</th><th>kg</th><th>declared</th><th>fused (90 %)</th><th>over {thr} %</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.code} className="border-t border-hairline"><td>{r.code}</td><td>{r.kg}</td><td>{claim} %</td><td className={r.f.lo > thr ? "text-risk" : ""}>{r.f.mean.toFixed(1)} [{r.f.lo.toFixed(0)}–{r.f.hi.toFixed(0)}]</td><td>{over(r.f.mean).toFixed(1)} pts</td></tr>)}</tbody></table></div>
          <p className="mt-3 text-[13px] text-muted-foreground">{rows.length} lots · {kgTot.toLocaleString("en-IN")} kg · lots whose whole 90 % interval is above the threshold are shown in red.</p></div>
        <div className={`${card} space-y-3`}><div className="text-[13px] text-muted-foreground">Penalty calculator <DataTag kind="hypothesis" /></div>
          <Num l="Moisture threshold in the contract (%)" v={thr} set={setThr} /><Num l="Penalty per point over (% of price)" v={pct} set={setPct} step={0.5} /><Num l="Price (₹/kg)" v={price} set={setPrice} step={0.5} />
          <dl className="space-y-1 border-t border-hairline pt-3 text-[14px]"><div className="flex justify-between"><dt className="text-muted-foreground">Defensible (interval lower bound)</dt><dd className="font-mono">₹{Math.round(penLo).toLocaleString("en-IN")}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">Best estimate</dt><dd className="font-mono">₹{Math.round(penMid).toLocaleString("en-IN")}</dd></div></dl>
          <button type="button" onClick={csv} className="h-10 w-full rounded-md bg-brand text-[14px] font-medium text-brand-ink hover:bg-brand-hover">Download evidence CSV</button>
          <p className="text-[12px] text-muted-foreground">Only meaningful where a quality clause exists. The clause above is a placeholder; the 1 %/point figure is from a published buyer practice, not a universal rule.</p></div>
      </div>
    </Section></>);
}

export function CctsPage() {
  const [coal, setCoal] = useState(900), [coalLhv, setCoalLhv] = useState(20);
  const F = FUELS["rice-husk-like"];
  const t = useMemo(() => {
    let kg = 0, gj = 0, gjLo = 0, gjHi = 0;
    LOTS.forEach((_, i) => { const e = fin.fused[i], k = kgOf(i); kg += k; gj += (k * lhvAr(F, e.mean / 100)) / 1000; gjLo += (k * lhvAr(F, e.hi / 100)) / 1000; gjHi += (k * lhvAr(F, e.lo / 100)) / 1000; });
    return { kg, gj, gjLo, gjHi };
  }, [F]);
  const coalGj = (coal * 1000 * coalLhv) / 1000, tsr = t.gj / (t.gj + coalGj);
  const csv = () => download("fuellens-fuel-evidence.csv", "lot,kg,moisture_pct,lo90,hi90,lhv_ar_mj_kg,energy_gj,tag\n" + LOTS.map((l, i) => { const e = fin.fused[i], k = kgOf(i), q = lhvAr(F, e.mean / 100); return [l.code, k, e.mean.toFixed(1), e.lo.toFixed(1), e.hi.toFixed(1), q.toFixed(2), ((k * q) / 1000).toFixed(2), "simulated"].join(","); }).join("\n"));
  return (<>
    <PageHeader eyebrow="CCTS evidence pack" title="Fuel evidence for the carbon market.">What a monitoring plan needs from the fuel side: mass, energy with its method and uncertainty, and the biomass share. Evidence, not certification.</PageHeader>
    <Section>
      <div className="grid gap-4 md:grid-cols-3"><div className={card}><div className="text-[13px] text-muted-foreground">Biomass delivered</div><div className="font-mono text-[26px]">{(t.kg / 1000).toFixed(1)} t</div><DataTag kind="sim" /></div>
        <div className={card}><div className="text-[13px] text-muted-foreground">Energy (net, as received)</div><div className="font-mono text-[26px]">{t.gj.toFixed(0)} GJ</div><div className="font-mono text-[12.5px] text-muted-foreground">interval {t.gjLo.toFixed(0)}–{t.gjHi.toFixed(0)} GJ</div><DataTag kind="estimate" /></div>
        <div className={card}><div className="text-[13px] text-muted-foreground">Biomass share of thermal input</div><div className="font-mono text-[26px]">{(tsr * 100).toFixed(0)} %</div><div className="font-mono text-[12.5px] text-muted-foreground">given the coal input on the right</div><DataTag kind="hypothesis" /></div></div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className={`${card} space-y-3`}><div className="text-[13px] text-muted-foreground">Fossil co-firing input (you provide; not measured here)</div><Num l="Coal burned in the period (tonnes)" v={coal} set={setCoal} step={50} /><Num l="Coal net calorific value (MJ/kg)" v={coalLhv} set={setCoalLhv} step={0.5} /></div>
        <div className={card}><ul className="list-disc space-y-1.5 pl-5 text-[14px] text-muted-foreground"><li>Biomass CO₂ is <b className="text-ink">excluded</b> from compliance totals and reported separately as biogenic (BEE procedure). We claim no CO₂ saved by burning biomass.</li><li>The value is the evidence: lot mass and energy with method and uncertainty, and proof of how much fossil fuel the biomass displaced.</li><li>Site-specific emission factors need lab net calorific value and carbon: lab results override estimates when present.</li><li>No emission factors are applied on this page because we have not verified the official values.</li></ul>
          <button type="button" onClick={csv} className="mt-4 h-10 rounded-md bg-brand px-4 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">Download lot-level CSV</button></div></div>
      <p className="mt-4 text-[12px] text-muted-foreground">Energy uses the heat-loss reference fuel (rice-husk-like, illustrative composition) and the fused moisture of each simulated lot.</p>
    </Section></>);
}
