import { chromium } from "@playwright/test";
import { execSync } from "node:child_process";
import { renameSync, mkdirSync } from "node:fs";
const base = process.env.E2E_BASE ?? "http://localhost:3000", out = "../../docs/assets";
const b = await chromium.launch();
const shot = async (ctx, route, name, act) => { const p = await ctx.newPage(); await p.goto(base + route); await p.waitForTimeout(500); if (act) await act(p); await p.screenshot({ path: `${out}/shots/${name}.png` }); await p.close(); };
const d = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await shot(d, "/", "landing", async (p) => { await p.getByRole("button", { name: /^Moisture:/ }).click(); });
await shot(d, "/live", "live");
await shot(d, "/lot/LOT-DEMO-0042", "lot");
await shot(d, "/boiler", "boiler", async (p) => { await p.getByLabel(/Fuel moisture/).fill("40"); });
await shot(d, "/advisor", "advisor", async (p) => { await p.getByRole("button", { name: "Ask for an unsafe setpoint" }).click(); });
await shot(d, "/passport/LOT-DEMO-0042", "passport", async (p) => { await p.getByRole("button", { name: "Verify" }).click(); await p.waitForTimeout(2200); });
await shot(d, "/passport/LOT-DEMO-0042", "passport-broken", async (p) => { await p.getByRole("button", { name: "Break the chain" }).click(); await p.getByRole("button", { name: "Verify" }).click(); await p.waitForTimeout(2200); });
await shot(d, "/business", "business");
await shot(d, "/proofs", "proofs");
await shot(d, "/model", "model");
const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
await shot(m, "/", "landing-mobile");
// demo video for the GIF
mkdirSync(`${out}/tmp`, { recursive: true });
const v = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: `${out}/tmp`, size: { width: 1280, height: 720 } } });
const p = await v.newPage();
await p.goto(base + "/"); await p.waitForTimeout(600);
for (const [x, y] of [[300, 420], [640, 480], [980, 420], [640, 520]]) { await p.mouse.move(x, y, { steps: 18 }); await p.waitForTimeout(450); }
await p.goto(base + "/live"); await p.waitForTimeout(500); await p.getByRole("button", { name: "Replay" }).click(); await p.waitForTimeout(9000);
await p.goto(base + "/boiler"); await p.getByLabel(/Fuel moisture/).fill("20"); await p.waitForTimeout(500);
for (const val of ["26", "33", "40", "46"]) { await p.getByLabel(/Fuel moisture/).fill(val); await p.waitForTimeout(550); }
await p.goto(base + "/advisor"); await p.waitForTimeout(600); await p.getByRole("button", { name: "Ask for an unsafe setpoint" }).click(); await p.waitForTimeout(1200);
await p.goto(base + "/passport/LOT-DEMO-0042"); await p.getByRole("button", { name: "Verify" }).click(); await p.waitForTimeout(2300);
await p.getByRole("button", { name: "Break the chain" }).click(); await p.getByRole("button", { name: "Verify" }).click(); await p.waitForTimeout(2300);
const path = await p.video().path(); await v.close(); await b.close();
execSync(`ffmpeg -y -loglevel error -i "${path}" -vf "fps=8,scale=880:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=96[pl];[s1][pl]paletteuse=dither=bayer:bayer_scale=4" ${out}/demo.gif`);
execSync(`rm -rf ${out}/tmp`); console.log("captured");
