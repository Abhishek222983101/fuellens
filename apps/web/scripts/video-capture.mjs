// Records product clips of the FuelLens app (CDP screencast, 2x, injected cursor, real time) for the demo video.
// Usage: BASE=http://localhost:3000 node scripts/video-capture.mjs [clipId ...]  ->  ~/fuellens-video/public/clips/<id>.mp4 (1920x1080, 30 fps)
import { chromium } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const BASE = process.env.BASE ?? "http://localhost:3000", HOME = process.env.HOME;
const OUT = `${HOME}/fuellens-video/public/clips`, TMP = "/tmp/fl-frames"; mkdirSync(OUT, { recursive: true });
const only = new Set(process.argv.slice(2));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2, colorScheme: "light" });
await ctx.addInitScript(() => {
  const css = document.createElement("style"); css.textContent = `button.fixed.bottom-3.right-3,.fixed.bottom-4.right-4{display:none!important}`;
  const hide = () => document.querySelectorAll("button").forEach((el) => { if (/How this page works/.test(el.textContent || "")) el.style.display = "none"; });
  setInterval(hide, 250);
  const mk = () => {
    if (document.getElementById("__cur")) return; document.documentElement.append(css);
    const c = document.createElement("div"); c.id = "__cur";
    c.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26"><path d="M5 3 L5 21 L9.6 16.8 L12.6 23.4 L15.6 22 L12.7 15.6 L19 15.4 Z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    c.style.cssText = "position:fixed;z-index:2147483647;left:0;top:0;pointer-events:none;transform:translate(var(--x,-60px),var(--y,-60px));filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))";
    const r = document.createElement("div"); r.id = "__ring"; r.style.cssText = "position:fixed;z-index:2147483646;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid rgba(180,83,9,.8);pointer-events:none;opacity:0;transform:translate(var(--x,-60px),var(--y,-60px))";
    document.documentElement.append(r, c);
    const xy = sessionStorage.getItem("__xy"); if (xy) { const [x, y] = xy.split(","); for (const el of [c, r]) { el.style.setProperty("--x", x + "px"); el.style.setProperty("--y", y + "px"); } }
    addEventListener("mousemove", (e) => { for (const el of [c, r]) { el.style.setProperty("--x", e.clientX + "px"); el.style.setProperty("--y", e.clientY + "px"); } sessionStorage.setItem("__xy", e.clientX + "," + e.clientY); });
    addEventListener("mousedown", () => r.animate([{ opacity: 0.9, scale: ".4" }, { opacity: 0, scale: "1.7" }], { duration: 450, easing: "ease-out" }));
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", mk); else mk();
});
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), wait = (ms) => page.waitForTimeout(ms);
let mx = 1100, my = 700;
async function glide(loc, ms = 650) {
  await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); const tx = b.x + Math.min(b.width / 2, 160), ty = b.y + Math.min(b.height / 2, 40);
  const n = Math.max(12, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { const k = i / n, e = 1 - Math.pow(1 - k, 3); await page.mouse.move(mx + (tx - mx) * e, my + (ty - my) * e); await wait(10); } mx = tx; my = ty;
}
const click = async (loc, ms) => { await glide(loc, ms); await wait(180); await page.mouse.down(); await wait(70); await page.mouse.up(); };
async function smooth(y, ms = 1200) {
  await page.evaluate(([to, dur]) => new Promise((res) => { const from = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, from + (to - from) * e); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [y, ms]);
}
const scrollToEl = async (loc, off = 110, ms = 1200) => smooth(Math.max(0, await loc.evaluate((el, o) => el.getBoundingClientRect().top + scrollY - o, off)), ms);
const go = async (path) => { await page.goto(BASE + path, { waitUntil: "load" }); await page.mouse.move(mx, my); await wait(2200); };
async function run(name, fn) {
  const dir = `${TMP}/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); const frames = [];
  const onFrame = async (f) => { frames.push({ t: f.metadata.timestamp, file: `${dir}/${String(frames.length).padStart(5, "0")}.jpg` }); writeFileSync(frames.at(-1).file, Buffer.from(f.data, "base64")); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); };
  cdp.on("Page.screencastFrame", onFrame); await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: 2880, maxHeight: 1620, everyNthFrame: 1 });
  const t0 = Date.now() / 1000; try { await fn(); } catch (e) { console.log(name, "ACTION ERROR", e.message.split("\n")[0]); } const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast"); cdp.off("Page.screencastFrame", onFrame);
  let list = ""; frames[0].t = t0; frames.forEach((f, i) => { const next = frames[i + 1]?.t ?? t1; list += `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`; }); list += `file '${frames.at(-1).file}'\n`; writeFileSync(`${dir}/list.txt`, list);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-t", (t1 - t0).toFixed(3), "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "medium", `${OUT}/${name}.mp4`]);
  rmSync(dir, { recursive: true, force: true }); console.log(name.padEnd(12), `${(t1 - t0).toFixed(1)}s`, `${frames.length} frames`);
}
const clips = {
  "l1-live": async () => { await go("/live"); await run("l1-live", async () => { await wait(900); await scrollToEl(page.getByRole("button", { name: "Replay" }), 150, 1100); await wait(500); await click(page.getByRole("button", { name: "Replay" }), 700); await wait(11500); }); },
  "l2-drift": async () => { await go("/live"); await scrollToEl(page.getByRole("button", { name: "Replay" }), 150, 600); await wait(400);
    const sl = page.getByLabel("Replay position (lots seen)"); await sl.focus(); await page.keyboard.press("Home");
    await run("l2-drift", async () => { for (let i = 0; i < 12; i++) { await page.keyboard.press("ArrowRight"); await wait(60); } await wait(600); for (let i = 0; i < 12; i++) { await page.keyboard.press("ArrowRight"); await wait(330); } await wait(2200); }); },
  "l3-lot": async () => { await go("/lot/LOT-DEMO-0042"); await smooth(250, 800); await wait(400); await run("l3-lot", async () => { await wait(1800); await glide(page.locator('[role="meter"]').first(), 900); await wait(2400); await smooth(520, 1200); await wait(1800); }); },
  "l4-try": async () => { await go("/try"); await smooth(300, 700); await wait(300); await run("l4-try", async () => { await wait(1200); await page.setInputFiles("#img", "/tmp/flat.png"); await wait(2600); await page.setInputFiles("#img", HOME + "/fuellens-video/public/stills/woodchips.jpg"); await page.waitForSelector('[role="meter"]', { timeout: 60000 }).catch(() => {}); await wait(3200); }); },
  "l5-advisor": async () => { await go("/advisor"); await run("l5-advisor", async () => { await wait(1200); await smooth(260, 900); await wait(500); await click(page.getByRole("button", { name: "Ask for an unsafe setpoint" }), 800); await wait(3400); await click(page.getByRole("button", { name: "Back to the baseline" }), 600); await wait(1200); }); },
  "l6-passport": async () => { await go("/passport/LOT-DEMO-0042"); await smooth(230, 700); await wait(300); await run("l6-passport", async () => { await wait(1500); await click(page.getByRole("button", { name: "Verify", exact: true }), 800); await wait(2600); await click(page.getByRole("button", { name: "Break the chain" }), 700); await wait(500); await click(page.getByRole("button", { name: "Verify", exact: true }), 500); await wait(2800); await click(page.getByRole("button", { name: "Restore the chain" }), 600); await wait(900); }); },
  "l7-proofs": async () => { await go("/proofs"); await run("l7-proofs", async () => { await wait(1400); await smooth(650, 2600); await wait(900); await smooth(1150, 2600); await wait(1100); }); },
  "p1-landing": async () => { await go("/"); await run("p1-landing", async () => { await wait(1000); await page.mouse.move(980, 330); await wait(300); for (let i = 0; i < 40; i++) { await page.mouse.move(980 + Math.sin(i / 6) * 130, 330 + Math.cos(i / 8) * 70); await wait(45); } await wait(800); }); },
};
for (const [id, fn] of Object.entries(clips)) if (!only.size || only.has(id)) await fn();
await browser.close();
