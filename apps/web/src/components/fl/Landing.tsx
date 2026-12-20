"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Camera, Flame, GitMerge, ShieldCheck } from "lucide-react";
import { DataTag, btn } from "@/components/kit";
import { Frame, Eyebrow } from "@/components/landing/Frame";
import { Reveal } from "@/components/landing/Reveal";
import { Marquee } from "@/components/ui/marquee";
import { NumberTicker } from "@/components/ui/number-ticker";
import { CornerFrame } from "@/components/ui/CornerFrame";
import { DotGrid } from "@/components/ui/DotGrid";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LensReveal } from "@/components/ui/x21/lens-reveal";
import { Gauge } from "@/components/ui/x21/gauge";
import { CompareTable } from "@/components/ui/x21/compare";
import { cn } from "@/lib/utils";
import { STEPS, LOTS } from "./data";
import { FUELS, lhvAr } from "@/lib/core/fuelmodel";
import { MATRIX_COLUMNS, MATRIX_ROWS } from "./matrix";

const fin = STEPS[STEPS.length - 1], L = 14, c = fin.camera[L], f = fin.fused[L], b = fin.boilerOnly[L], lhv = lhvAr(FUELS["rice-husk-like"], c.mean / 100);
const GH = "https://github.com/Abhishek222983101/fuellens";
const USED = ["MobileNetV2 → ONNX", "Temporal conv net", "Gaussian fusion", "Conformal intervals", "SHA-256 hash chain", "HMAC-SHA256 ingest", "Neon Postgres", "Next.js 16", "WoodChip-MC (public images)", "Heat-loss method", "BEE sampling rules", "Python + TypeScript parity", "C++ safety logic"];
const SPOTS = [{ x: 24, y: 36, k: "Type", v: "rice husk-like", s: "demo label" }, { x: 52, y: 58, k: "Moisture", v: `${c.mean.toFixed(0)} %  [${c.lo.toFixed(0)}–${c.hi.toFixed(0)}]`, s: "Estimate, 90 % interval" }, { x: 76, y: 34, k: "Energy", v: `${lhv.toFixed(1)} MJ/kg`, s: "as received, from moisture" }];

function Husk({ id, dark }: { id: string; dark?: boolean }) {
  return (<div className={cn("absolute inset-0 bg-[#d9c7a0]", dark && "brightness-[.45] contrast-125 saturate-150")}>
    <svg className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden><defs>
      <filter id={`${id}a`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.12" numOctaves="4" seed="9" /><feColorMatrix type="matrix" values="0.9 0 0 0 0.45  0.6 0 0 0 0.32  0.3 0 0 0 0.1  0 0 0 0 1" /></filter>
      <filter id={`${id}b`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0.2" /><feComponentTransfer><feFuncA type="linear" slope="0.18" /></feComponentTransfer></filter></defs>
      <rect width="100%" height="100%" filter={`url(#${id}a)`} /><rect width="100%" height="100%" filter={`url(#${id}b)`} /></svg></div>);
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <DotGrid className="pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-10 border-x border-hairline px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <Eyebrow>Thermax Innomax 2.0 · theme 5 · AI &amp; ML</Eyebrow>
          <h1 className="h-xl text-balance">Know the fuel before it burns.</h1>
          <p className="lead mt-6 max-w-[50ch]">FuelLens estimates the moisture and energy of biomass fuel from a camera on the feed belt, confirms it from the boiler&apos;s own response about 22 minutes later, and gives every lot a passport anyone can verify.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/live?tour=1" className={cn(btn.primary, "h-12 px-6 text-[15px]")}>Start the judge tour <ArrowRight className="size-4" /></Link>
            <Link href="/passport/LOT-DEMO-0042" className={cn(btn.secondary, "h-12 px-6 text-[15px]")}>Verify a passport</Link>
            <Link href="/try" className={cn(btn.ghost, "h-12 px-4 text-[15px]")}>Try a photo <ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground"><DataTag kind="sim" /><span>Boiler data is simulated and labelled everywhere; the vision model is trained on real public images.</span></div>
        </div>
        <div>
          <LensReveal
            label="Fuel tray with a movable lens"
            description={`Moving the lens over the tray shows the model's readings: type rice husk-like, moisture ${c.mean.toFixed(0)} percent with a 90 percent interval of ${c.lo.toFixed(0)} to ${c.hi.toFixed(0)}, energy ${lhv.toFixed(1)} megajoules per kilogram. Demo data on a generated texture.`}
            className="h-[300px] w-full md:h-[400px]"
            base={<><Husk id="hb" /><span className="absolute bottom-3 left-3 rounded-sm bg-white/85 px-2 py-0.5 text-[11.5px]">Demo texture, not a real photograph. Hover, touch or use arrow keys.</span></>}
            hidden={<><Husk id="hh" dark /><div className="absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, transparent 0 11px, rgb(255 255 255 / .08) 11px 12px), repeating-linear-gradient(90deg, transparent 0 11px, rgb(255 255 255 / .08) 11px 12px)" }} />
              {SPOTS.map((s) => <div key={s.k} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md bg-ink/90 px-3 py-2 text-white" style={{ left: `${s.x}%`, top: `${s.y}%` }}><div className="font-mono text-[11px] opacity-70">{s.k}</div><div className="font-mono text-[15px] whitespace-nowrap">{s.v}</div><div className="text-[11px] opacity-70">{s.s}</div></div>)}</>}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><DataTag kind="demo" /><ul className="flex flex-wrap gap-2 font-mono text-[12.5px] text-muted-foreground">{SPOTS.map((s) => <li key={s.k} className="rounded-sm border border-hairline-strong px-2.5 py-1">{s.k}: {s.v}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}

function Marquees() {
  return (
    <section aria-label="What FuelLens is built from" className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-6 border-x border-hairline py-5 pl-5 md:pl-10">
        <p className="hidden shrink-0 text-[13px] text-muted-foreground md:block">What we actually use</p>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <Marquee pauseOnHover className="[--duration:46s] [--gap:0.75rem] p-0">{USED.map((n) => <span key={n} className="inline-flex items-center rounded-full border border-hairline bg-surface px-3.5 py-1.5 font-mono text-[12.5px] whitespace-nowrap">{n}</span>)}</Marquee>
        </div>
      </div>
    </section>
  );
}

function Numbers() {
  const items: [number, string, string, string, number?][] = [[45226, "", "process boilers in India", "iFOREST 2025"], [48, " %", "of capacity burns biomass or bagasse", "iFOREST 2025"], [31, " %", "energy per kg lost from 20 % to 40 % moisture", "our heat-loss calculation"], [22, " min", "before the boiler can confirm a lot", "nominal delay in the model"], [0.45, " pts", "fused error, simulated scenario", "camera alone: 2.76", 2]];
  return (
    <div className="grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline md:grid-cols-5">
      {items.map(([v, u, label, src, dp]) => (
        <div key={label} className="bg-surface p-5">
          <div className="font-display text-[44px] leading-none tracking-tight"><NumberTicker value={v} decimalPlaces={dp ?? 0} />{u}</div>
          <p className="mt-3 text-[14px] leading-snug">{label}</p><p className="mt-1 font-mono text-[11.5px] text-muted-foreground">{src}</p>
        </div>))}
    </div>
  );
}

const TABS = [
  { id: "look", icon: Camera, title: "Look", sum: "A camera and scale at the feed point answer when the lot is loaded." },
  { id: "listen", icon: Flame, title: "Listen", sum: "The boiler's own response confirms it about 22 minutes later." },
  { id: "fuse", icon: GitMerge, title: "Fuse", sum: "Both are combined, and the boiler recalibrates the camera." },
  { id: "prove", icon: ShieldCheck, title: "Prove", sum: "Every lot gets a hash-chained passport anyone can verify." },
] as const;

function Explainer() {
  const [t, setT] = useState<(typeof TABS)[number]["id"]>("look");
  const bar = (sd: number, tone: string) => <div className="h-2.5 rounded-full" style={{ width: `${Math.min(100, sd * 18)}%`, background: tone }} />;
  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div role="tablist" aria-label="How FuelLens works" className="flex flex-col gap-2">
        {TABS.map((x) => (
          <button key={x.id} role="tab" id={`tab-${x.id}`} aria-selected={t === x.id} aria-controls="panel-explain" onClick={() => setT(x.id)}
            className={cn("flex items-start gap-4 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand", t === x.id ? "border-ink/40 bg-surface shadow-sm" : "border-hairline hover:bg-surface-2")}>
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", t === x.id ? "bg-brand text-brand-ink" : "bg-surface-2")}><x.icon className="size-5" aria-hidden /></span>
            <span><span className="block text-[18px]">{x.title}</span><span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">{x.sum}</span></span>
          </button>))}
      </div>
      <div role="tabpanel" id="panel-explain" aria-labelledby={`tab-${t}`} className="min-h-[360px] rounded-xl border border-hairline bg-surface p-6">
        {t === "look" && <div><div className="flex items-center justify-between"><span className="text-[14px] text-muted-foreground">Camera estimate, lot 15 (corrected)</span><DataTag kind="estimate" /></div>
          <Gauge value={c.mean} label="Moisture, wet basis" threshold={40} className="mx-auto mt-4 w-[300px]" />
          <p className="mt-4 text-center font-mono text-[14px]">90 % interval {c.lo.toFixed(0)}–{c.hi.toFixed(0)} % · energy {lhv.toFixed(1)} MJ/kg</p></div>}
        {t === "listen" && <div><div className="flex items-center justify-between"><span className="text-[14px] text-muted-foreground">Boiler-response model</span><DataTag kind="sim" /></div>
          <div className="mt-6 font-mono text-[44px]">{b.mean.toFixed(1)} %</div><p className="font-mono text-[13px] text-muted-foreground">± {b.sd.toFixed(1)} · confirmed about 22 min after loading</p>
          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">A temporal conv net reads oxygen, steam, furnace temperature and feed over 30 minutes and infers the moisture of the fuel entering the flame. On simulated episodes its error is about 1 point against 9 for guessing the average.</p></div>}
        {t === "fuse" && <div><div className="flex items-center justify-between"><span className="text-[14px] text-muted-foreground">Uncertainty, one standard deviation</span><DataTag kind="confirmed" /></div>
          <div className="mt-6 space-y-5"><div><div className="mb-1.5 flex justify-between font-mono text-[13px]"><span>Camera alone</span><span>{c.sd.toFixed(1)} pts</span></div>{bar(c.sd, "var(--estimate)")}</div>
            <div><div className="mb-1.5 flex justify-between font-mono text-[13px]"><span>Camera + boiler (fused)</span><span>{f.sd.toFixed(1)} pts</span></div>{bar(f.sd, "var(--confirmed)")}</div></div>
          <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">Each lot is a Gaussian; the boiler sees a delayed mixture of lots, so the posterior is solved over all lots together. Confirmed lots then recalibrate the camera, and a guard freezes that if the boiler disagrees with an oven sample.</p></div>}
        {t === "prove" && <div><div className="flex items-center justify-between"><span className="text-[14px] text-muted-foreground">One lot, seven chained events</span><DataTag kind="demo" /></div>
          <ol className="mt-5 space-y-2 font-mono text-[13.5px]">{["received", "imaged", "estimated", "fed", "boiler_confirmed", "calibrated", "closed"].map((e, i) => <li key={e} className="flex items-center gap-3 rounded-md border border-hairline px-3 py-2"><span className="text-muted-foreground">{i + 1}</span>{e}<span className="ml-auto text-muted-foreground">sha-256 ↩ previous</span></li>)}</ol>
          <Link href="/passport/LOT-DEMO-0042" className={cn(btn.secondary, "mt-5")}>Verify it, then break it <ArrowRight className="size-4" /></Link></div>}
      </div>
    </div>
  );
}

function Walls() {
  const w: [string, string, string, string[]][] = [["Wall 1", "Early", "The camera answers at loading, with an interval, not a single number.", ["weighs every tray", "signs every reading", "refuses blurred or empty frames"]], ["Wall 2", "Honest", "Simulated data is tagged, limits are on the page, misses are listed.", ["estimates are ranges", "targets missed are shown", "no CO₂ saved claims"]], ["Wall 3", "Verifiable", "A hash chain per lot, in the database and checkable without us.", ["every event chained", "an edit is located exactly", "append-only in Postgres"]]];
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {w.map(([k, t, d, l]) => (
        <CornerFrame key={t} label="" className="flex flex-col border border-hairline p-6">
          <p className="relative font-mono text-[13px] text-muted-foreground">{k}</p>
          <h3 className="font-display relative mt-1 text-[44px] leading-none">{t}</h3>
          <p className="relative mt-4 text-[16px] leading-[1.6]">{d}</p>
          <ul className="relative mt-5 space-y-1.5 font-mono text-[13px]">{l.map((x) => <li key={x} className="rounded-md border border-hairline bg-surface px-3 py-1.5">{x}</li>)}</ul>
        </CornerFrame>))}
    </div>
  );
}

const faq = [["Is fuel-from-flame new?", "No. Boiler-response fuel sensing is published research and a sold product. Our contribution is fusing it with an early camera estimate, letting the boiler recalibrate the camera, and keeping an evidence ledger."], ["Why not just buy an NIR analyser?", "Certified NIR and X-ray heads are more accurate. We offer an early, cheaper look with an honest interval, boiler confirmation, and evidence."], ["How do you know the boiler's label is right?", "We adapt only bias and scale, only from fully confirmed lots, and a guard freezes calibration if the boiler disagrees with an oven sample."], ["What is simulated?", "The camera readings, the boiler response and the plant data. A vision model and a learned response model are not trained yet. Every number is tagged."], ["Is it safe?", "Advisory only. A shield outside every model refuses unsafe suggestions. Nothing writes to a plant."]];
const stops = [["Live", "/live", "A lot and the boiler's reaction"], ["Lot", "/lot/LOT-DEMO-0042", "Early, late, fused"], ["Boiler", "/boiler", "Drag the moisture"], ["Advisor", "/advisor", "A shield that refuses"], ["Passport", "/passport/LOT-DEMO-0042", "Verify, then break it"], ["Supplier & CCTS", "/ccts", "Evidence packs (planned)"], ["Business", "/business", "ROI and honest competitors"], ["Proofs", "/proofs", "Every claim, with status"]];

function Head({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (<div className="max-w-[900px]"><Eyebrow>{eyebrow}</Eyebrow><h2 className="h-lg text-balance">{title}</h2>{sub && <p className="lead mt-5 max-w-[56ch]">{sub}</p>}</div>);
}

export function Landing() {
  return (<>
    <Hero />
    <Marquees />
    <Frame id="numbers" tone="muted" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="Why it matters" title="Half of India's steam burns biomass. Nobody can see the fuel." />
      <div className="mt-10"><Numbers /></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2"><blockquote className="rounded-xl border border-hairline bg-surface p-6"><p className="text-[17px] leading-relaxed">“Lack of mechanism or testing facility to verify biomass pellet composition”</p><footer className="mt-3 font-mono text-[12px] text-muted-foreground">CSE, biomass co-firing report (section heading)</footer></blockquote>
        <blockquote className="rounded-xl border border-hairline bg-surface p-6"><p className="text-[17px] leading-relaxed">“…taking “as fired basis” samples for solid from auto-sampler installed at solid fuel feeding points for the purpose of fuel sampling.”</p><footer className="mt-3 font-mono text-[12px] text-muted-foreground">BEE Detailed Procedure for the Compliance Mechanism, Indian Carbon Market</footer></blockquote></div>
    </Reveal></div></Frame>
    <Frame id="how" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="How it works" title="Look. Listen. Fuse. Prove." sub="Four steps on one lot. Pick a step to see its real output from the demo scenario." />
      <div className="mt-12"><Explainer /></div>
    </Reveal></div></Frame>
    <Frame id="walls" tone="muted" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="Three load-bearing walls" title="Measure. Don't claim." sub="Remove any one and the proof stops holding." />
      <div className="mt-12"><Walls /></div>
    </Reveal></div></Frame>
    <Frame id="compare" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="Where it sits" title="Not another boiler model. The fuel side." sub="Boiler-response fuel sensing already exists. We add the early camera, self-calibration, calibrated intervals and an evidence ledger." />
      <div className="mt-10"><CompareTable columns={MATRIX_COLUMNS} rows={MATRIX_ROWS} /></div>
    </Reveal></div></Frame>
    <Frame id="judge" tone="muted" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="Try it in 3 minutes" title="Eight stops, one lot." />
      <div className="mt-10 grid gap-3 md:grid-cols-4">{stops.map(([k, h, d], i) => <Link key={k} href={h} className="group rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink/40"><span className="font-mono text-[12px] text-muted-foreground">{i + 1}</span><div className="flex items-center justify-between text-[17px]">{k}<ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden /></div><p className="text-[13.5px] text-muted-foreground">{d}</p></Link>)}</div>
    </Reveal></div></Frame>
    <Frame id="faq" inner="!py-0"><div className="sec-pad"><Reveal>
      <Head eyebrow="Questions" title="Straight answers." />
      <div className="mt-10 max-w-[900px]"><Accordion>{faq.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger className="text-left text-[17px]">{q}</AccordionTrigger><AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">{a}</AccordionContent></AccordionItem>)}</Accordion></div>
    </Reveal></div></Frame>
    <Frame inner="!py-0" tone="muted"><div className="sec-pad"><Reveal>
      <div className="rounded-2xl bg-ink p-8 text-white md:p-14"><h2 className="font-display max-w-[16ch] text-[clamp(34px,5vw,64px)] leading-[1.02] text-balance">What is on your belt?</h2><p className="mt-3 max-w-xl text-white/70">Open a lot&apos;s passport and recompute its hashes yourself. {LOTS.length} simulated lots are stored in the database.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="/passport/LOT-DEMO-0042" className="inline-flex h-12 items-center rounded-md bg-white px-6 text-[15px] font-medium text-ink hover:bg-white/90">Open LOT-DEMO-0042</Link><a href={GH} className="inline-flex h-12 items-center rounded-md border border-white/30 px-6 text-[15px] hover:bg-white/10">GitHub repo</a></div></div>
    </Reveal></div></Frame>
  </>);
}
