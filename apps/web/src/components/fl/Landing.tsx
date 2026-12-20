"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { DataTag } from "@/components/kit";
import { STEPS, LOTS } from "./data";
import { FUELS, lhvAr } from "@/lib/core/fuelmodel";

const fin = STEPS[STEPS.length - 1], L = 14, c = fin.camera[L], lhv = lhvAr(FUELS["rice-husk-like"], c.mean / 100);
const SPOTS = [{ x: 28, y: 38, k: "Type", v: "rice husk-like", s: "demo label" }, { x: 52, y: 55, k: "Moisture", v: `${c.mean.toFixed(0)} %  [${c.lo.toFixed(0)}–${c.hi.toFixed(0)}]`, s: "Estimate, 90 % interval" }, { x: 74, y: 40, k: "Energy", v: `${lhv.toFixed(1)} MJ/kg`, s: "as received, from moisture" }];
const GH = "https://github.com/Abhishek222983101/fuellens";

function LensHero() {
  const ref = useRef<HTMLDivElement>(null), [pos, setPos] = useState({ x: 52, y: 55 });
  const move = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); };
  const near = SPOTS.reduce((a, s) => (Math.hypot(s.x - pos.x, s.y - pos.y) < Math.hypot(a.x - pos.x, a.y - pos.y) ? s : a));
  return (
    <div>
      <div ref={ref} onPointerMove={move} className="relative mx-auto aspect-[16/8] w-full max-w-[980px] cursor-none touch-none overflow-hidden rounded-xl border border-hairline-strong bg-[#d9c7a0]" aria-label="A photograph-like fuel texture with a movable lens showing the model's readings">
        <svg className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden><defs>
          <filter id="husk" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.12" numOctaves="4" seed="9" /><feColorMatrix type="matrix" values="0.9 0 0 0 0.45  0.6 0 0 0 0.32  0.3 0 0 0 0.1  0 0 0 0 1" /></filter>
          <filter id="husk2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0.2" /><feComponentTransfer><feFuncA type="linear" slope="0.18" /></feComponentTransfer></filter></defs>
          <rect width="100%" height="100%" filter="url(#husk)" /><rect width="100%" height="100%" filter="url(#husk2)" /></svg>
        <div className="absolute inset-0" style={{ clipPath: `circle(86px at ${pos.x}% ${pos.y}%)`, background: "rgb(9 9 11 / .55)", backdropFilter: "contrast(1.25) saturate(1.2)" }}>
          <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, transparent 0 11px, rgb(255 255 255 / .07) 11px 12px), repeating-linear-gradient(90deg, transparent 0 11px, rgb(255 255 255 / .07) 11px 12px)" }} /></div>
        <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/90 shadow-[0_0_0_1px_rgb(9_9_11/.4)]" style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: 172, height: 172 }} />
        <div className="pointer-events-none absolute -translate-x-1/2 rounded-md bg-ink px-3 py-2 text-white" style={{ left: `${Math.min(80, Math.max(20, pos.x))}%`, top: `calc(${pos.y}% + 98px)` }}>
          <div className="font-mono text-[11px] uppercase-none opacity-70">{near.k}</div><div className="font-mono text-[15px]">{near.v}</div><div className="text-[11px] opacity-70">{near.s}</div></div>
        <span className="absolute left-3 top-3"><DataTag kind="demo" /></span>
        <span className="absolute bottom-3 left-3 rounded-sm bg-white/85 px-2 py-0.5 text-[11.5px]">Model output on a demo texture, not a real photograph</span>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Move the lens with the keyboard">{SPOTS.map((s) => <button key={s.k} type="button" onClick={() => setPos({ x: s.x, y: s.y })} className="h-9 rounded-sm border border-hairline-strong px-3 font-mono text-[12.5px] hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">{s.k}: {s.v}</button>)}</div>
    </div>);
}

export function Landing() {
  const cards = [["Looks", `${c.mean.toFixed(0)} % [${c.lo.toFixed(0)}–${c.hi.toFixed(0)}]`, "the camera answers when the lot is loaded", "estimate"], ["Listens", "about 22 min later", "the boiler's own response confirms it", "sim"], ["Fuses", `${fin.camera[L].sd.toFixed(1)} → ${fin.fused[L].sd.toFixed(1)} pts sd`, "the interval narrows once the boiler speaks", "confirmed"], ["Proves", `${LOTS.length} passports`, "each verifies in your browser", "sim"]] as const;
  const stops = [["Live", "/live", "A lot and the boiler's reaction"], ["Lot", "/lot/LOT-DEMO-0042", "Early, late, fused"], ["Boiler", "/boiler", "Drag the moisture"], ["Advisor", "/advisor", "A shield that refuses"], ["Passport", "/passport/LOT-DEMO-0042", "Verify, then break it"], ["Supplier & CCTS", "/ccts", "Evidence packs (planned)"], ["Business", "/business", "ROI and honest competitors"], ["Proofs", "/proofs", "Every claim, with status"]];
  const faq = [["Is fuel-from-flame new?", "No. Boiler-response fuel sensing is published research and a sold product. Our contribution is fusing it with an early camera estimate, letting the boiler recalibrate the camera, and keeping an evidence ledger."], ["Why not just buy an NIR analyser?", "Certified NIR and X-ray heads are more accurate. We offer an early, cheaper look with an honest interval, boiler confirmation, and evidence."], ["How do you know the boiler's label is right?", "We adapt only bias and scale, only from fully confirmed lots, and a guard freezes calibration if the boiler disagrees with an oven sample."], ["What is simulated?", "The camera readings, the boiler response and the plant data. A vision model and a learned response model are not trained yet. Every number is tagged."], ["Is it safe?", "Advisory only. A shield outside every model refuses unsafe suggestions. Nothing writes to a plant."]];
  return (<>
    <section className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-14 md:px-8">
      <p className="font-mono text-[12.5px] text-muted-foreground">Thermax Innomax 2.0 · theme 5 · AI &amp; ML</p>
      <h1 className="font-display mt-3 max-w-4xl text-[clamp(44px,8vw,88px)] leading-[0.98] tracking-[-0.02em]">Know the fuel before it burns.</h1>
      <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-muted-foreground">FuelLens estimates the moisture and energy of biomass fuel from a camera on the feed belt, confirms it from the boiler&apos;s own response, and gives every lot a passport anyone can verify.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link href="/live?tour=1" className="inline-flex h-12 items-center rounded-md bg-brand px-6 text-[15px] font-medium text-brand-ink hover:bg-brand-hover">Start the judge tour</Link><Link href="/passport/LOT-DEMO-0042" className="inline-flex h-12 items-center rounded-md border border-hairline-strong px-6 text-[15px] hover:bg-surface-2">Verify a passport</Link></div>
    </section>
    <section className="mx-auto w-full max-w-[1200px] px-4 md:px-8"><LensHero /></section>
    <section className="mx-auto mt-20 w-full max-w-[1200px] px-4 md:px-8"><h2 className="font-display text-[clamp(32px,5vw,56px)] tracking-[-0.015em]">Look. Listen. Fuse. Prove.</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-4">{cards.map(([k, v, d, t]) => <div key={k} className="border-t-2 border-ink pt-3"><div className="flex items-baseline justify-between"><span className="text-[17px]">{k}</span><DataTag kind={t} /></div><div className="mt-2 font-mono text-[20px]">{v}</div><p className="mt-1 text-[14px] text-muted-foreground">{d}</p></div>)}</div></section>
    <section className="mx-auto mt-20 w-full max-w-[1200px] px-4 md:px-8"><h2 className="font-display text-[clamp(32px,5vw,56px)] tracking-[-0.015em]">Half of India&apos;s steam burns biomass. Nobody can see the fuel.</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2"><blockquote className="rounded-xl border border-hairline bg-surface p-6"><p className="text-[17px] leading-relaxed">“Lack of mechanism or testing facility to verify biomass pellet composition”</p><footer className="mt-3 font-mono text-[12px] text-muted-foreground">CSE, biomass co-firing report (section heading)</footer></blockquote>
        <blockquote className="rounded-xl border border-hairline bg-surface p-6"><p className="text-[17px] leading-relaxed">“…taking “as fired basis” samples for solid from auto-sampler installed at solid fuel feeding points for the purpose of fuel sampling.”</p><footer className="mt-3 font-mono text-[12px] text-muted-foreground">BEE Detailed Procedure for the Compliance Mechanism, Indian Carbon Market</footer></blockquote></div>
      <p className="mt-4 max-w-3xl text-[15px] text-muted-foreground">45,226 process boilers, 48 % of capacity on biomass or bagasse (iFOREST 2025). Going from 20 % to 40 % moisture costs about 31 % of the energy per kg and 7.6 points of efficiency (our calculation, <Link className="underline" href="/boiler">try it</Link>).</p></section>
    <section className="mx-auto mt-20 w-full max-w-[1200px] px-4 md:px-8"><h2 className="font-display text-[clamp(32px,5vw,56px)] tracking-[-0.015em]">Eight stops, one lot.</h2>
      <div className="mt-6 grid gap-3 md:grid-cols-4">{stops.map(([k, h, d], i) => <Link key={k} href={h} className="rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink/40"><span className="font-mono text-[12px] text-muted-foreground">{i + 1}</span><div className="text-[17px]">{k}</div><p className="text-[13.5px] text-muted-foreground">{d}</p></Link>)}</div></section>
    <section className="mx-auto mt-20 w-full max-w-[1200px] px-4 md:px-8"><h2 className="font-display text-[clamp(32px,5vw,56px)] tracking-[-0.015em]">Measure. Don&apos;t claim.</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">{[["The station", ["weighs every tray", "signs every reading", "refuses blurred or empty frames"]], ["The passport", ["every event chained", "estimates are ranges", "simulated data is marked"]], ["The human", ["takes oven samples", "accepts or rejects advice", "cannot edit history"]]].map(([t, l]) => <div key={t as string} className="rounded-xl border border-hairline bg-surface p-5"><div className="font-display text-[24px]">{t as string}</div><ul className="mt-2 space-y-1 text-[14.5px] text-muted-foreground">{(l as string[]).map((x) => <li key={x}>✓ {x}</li>)}</ul></div>)}</div></section>
    <section className="mx-auto mt-20 w-full max-w-[1200px] px-4 md:px-8"><h2 className="font-display text-[clamp(32px,5vw,56px)] tracking-[-0.015em]">Straight answers.</h2>
      <div className="mt-6 max-w-3xl divide-y divide-hairline border-y border-hairline">{faq.map(([q, a]) => <details key={q} className="group py-4"><summary className="cursor-pointer list-none text-[17px] marker:hidden">{q}</summary><p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{a}</p></details>)}</div></section>
    <section className="mx-auto my-20 w-full max-w-[1200px] px-4 md:px-8"><div className="rounded-2xl bg-ink p-8 text-white md:p-12"><h2 className="font-display text-[clamp(30px,4.5vw,52px)]">What is on your belt?</h2><p className="mt-2 max-w-xl text-white/70">Open a lot&apos;s passport and recompute its hashes yourself.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/passport/LOT-DEMO-0042" className="inline-flex h-12 items-center rounded-md bg-white px-6 text-[15px] font-medium text-ink hover:bg-white/90">Open LOT-DEMO-0042</Link><a href={GH} className="inline-flex h-12 items-center rounded-md border border-white/30 px-6 text-[15px] hover:bg-white/10">GitHub repo</a></div></div></section></>);
}
