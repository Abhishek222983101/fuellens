// Dumps the real numbers the video's motion graphics use, computed by the app's own code. Run: pnpm exec tsx scripts/video-data.ts
import { writeFileSync } from "node:fs";
import { FUELS, efficiency, lhvAr } from "../src/lib/core/fuelmodel";
import sc from "../src/content/data/scenario.json";
import { runOnline } from "../src/lib/core/fusion";
const F = FUELS["rice-husk-like"];
const curve = []; for (let w = 10; w <= 50; w += 1) curve.push({ w, eff: +efficiency(F, w / 100, 7).eff.toFixed(2) });
const at = (w: number) => ({ w, eff: efficiency(F, w / 100, 7).eff, lhv: lhvAr(F, w / 100) });
const steps = runOnline(sc.lots as never, sc.late as never); const fin = steps[steps.length - 1], L = 14;
const lots = sc.lots as { code?: string; w_true: number }[];
const out = { curve, p20: at(20), p40: at(40),
  lot15: { camera: fin.camera[L], boiler: fin.boilerOnly[L], fused: fin.fused[L], truth: lots[L].w_true },
  series: fin.fused.map((f, i) => ({ i: i + 1, cam: fin.camera[i].mean, fused: f.mean, lo: f.lo, hi: f.hi, truth: lots[i].w_true })),
  cal: fin.cal };
writeFileSync(process.env.HOME + "/fuellens-video/src/data/real.json", JSON.stringify(out));
console.log("20%", at(20), "40%", at(40), "lot15", JSON.stringify(out.lot15).slice(0, 260), "cal", fin.cal);
