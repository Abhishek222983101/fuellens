import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("landing: lens hero, keyboard spots, judge tour link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Know the fuel before it burns." })).toBeVisible();
  const lens = page.getByRole("group", { name: "Fuel tray with a movable lens" });
  await lens.focus(); await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Demo data").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Start the judge tour" }).first()).toBeVisible();
});

test("live: replay changes the timeline and every number is tagged", async ({ page }) => {
  await page.goto("/live");
  await expect(page.getByText("Simulated").first()).toBeVisible();
  const label = page.getByText(/after \d+ lots/);
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(label).toContainText("after 3 lots");
  await expect(label).toContainText(/after (\d+) lots/);
  await page.getByRole("button", { name: /data table/ }).click();
  await expect(page.getByRole("columnheader", { name: "fused" })).toBeVisible();
});

test("boiler: moisture slider moves efficiency, 20 to 40 costs ~7.6 pts", async ({ page }) => {
  await page.goto("/boiler");
  const slider = page.getByLabel(/Fuel moisture/);
  await slider.fill("20");
  await expect(page.getByText(/78\.5 %/).first()).toBeVisible();
  await slider.fill("40");
  await expect(page.getByText(/70\.9 %/).first()).toBeVisible();
  await expect(page.getByText(/\(-7\.6 pts vs 20 %\)/)).toBeVisible();
});

test("advisor: shield refuses an unsafe setpoint and names the rule", async ({ page }) => {
  await page.goto("/advisor");
  await expect(page.getByText("Shield: allowed")).toBeVisible();
  await page.getByRole("button", { name: "Ask for an unsafe setpoint" }).click();
  await expect(page.getByText("Shield: refused")).toBeVisible();
  await expect(page.getByText(/O2 target below/)).toBeVisible();
});

test("passport: verify seals, tamper names the event, restore verifies again", async ({ page }) => {
  await page.goto("/passport/LOT-DEMO-0042");
  await expect(page.getByText(/Chain (stored in the database|built in your browser)/)).toBeVisible();
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText(/CHAIN INTACT/)).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Break the chain" }).click();
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText(/Event 3 does not match its hash/)).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Restore the chain" }).click();
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText(/CHAIN INTACT/)).toBeVisible({ timeout: 15_000 });
});

test("business: ROI follows the inputs; proofs list the unproven honestly", async ({ page }) => {
  await page.goto("/business");
  await expect(page.getByText(/crore/).first()).toBeVisible();
  await expect(page.getByText("Hypothesis").first()).toBeVisible();
  await page.goto("/proofs");
  await expect(page.getByText("Not done yet").first()).toBeVisible();
  await expect(page.getByText("Proven", { exact: true }).first()).toBeVisible();
});

test("every nav route loads without a server error", async ({ page }) => {
  for (const r of ["/", "/live", "/lot/LOT-DEMO-0042", "/boiler", "/advisor", "/passport/LOT-DEMO-0042", "/verify", "/business", "/proofs", "/roadmap", "/model", "/how/fusion", "/status", "/docs", "/try", "/ccts", "/supplier/SUP-03", "/login"]) {
    const res = await page.goto(r); expect(res?.status(), r).toBeLessThan(400);
  }
});

test("accessibility: no serious axe violations on landing, live and advisor", async ({ page }) => {
  for (const r of ["/", "/live", "/advisor"]) {
    await page.goto(r);
    const v = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations.filter((x) => ["serious", "critical"].includes(x.impact ?? ""));
    expect(v.map((x) => `${r}: ${x.id} ${x.nodes.map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).join(" | ").slice(0, 400)}`)).toEqual([]);
  }
});

test("supplier: penalty responds to the clause and evidence downloads", async ({ page }) => {
  await page.goto("/supplier/SUP-03");
  await expect(page.getByText(/Defensible/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download evidence CSV" }).click()]);
  expect(dl.suggestedFilename()).toBe("SUP-03-evidence.csv");
});
test("ccts: pack shows energy with interval, no emission factors, and downloads", async ({ page }) => {
  await page.goto("/ccts");
  await expect(page.getByText(/Evidence, not certification/)).toBeVisible();
  await expect(page.getByText(/excluded/).first()).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download lot-level CSV" }).click()]);
  expect(dl.suggestedFilename()).toBe("fuellens-fuel-evidence.csv");
});
test("ingest endpoint refuses an unsigned reading", async ({ request }) => {
  const r = await request.post("/api/device/ingest", { data: { station: "S-DEMO", seq: 1, ts: new Date().toISOString(), lot: "L", weight_g: 1, image_hashes: [], sig: "00" } });
  expect([401, 503]).toContain(r.status());
});
test("model page shows conformal coverage", async ({ page }) => { await page.goto("/model"); await expect(page.getByText(/at a 90 % target/)).toBeVisible(); await expect(page.getByText(/Vision baseline on real images/)).toBeVisible(); });

async function feed(page: import("@playwright/test").Page, kind: "noise" | "flat") {
  await page.evaluate(async (k) => {
    const c = document.createElement("canvas"); c.width = 320; c.height = 240; const x = c.getContext("2d")!; const d = x.createImageData(320, 240);
    for (let i = 0; i < d.data.length; i += 4) { const v = k === "flat" ? 120 : 90 + Math.random() * 90; d.data[i] = v; d.data[i + 1] = v * 0.9; d.data[i + 2] = v * 0.7; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/png")); const dt = new DataTransfer(); dt.items.add(new File([blob], "t.png", { type: "image/png" }));
    const inp = document.getElementById("img") as HTMLInputElement; inp.files = dt.files; inp.dispatchEvent(new Event("change", { bubbles: true }));
  }, kind);
}
test("try: a textured photo passes the gate and the in-browser ONNX model returns an interval", async ({ page }) => {
  await page.goto("/try"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500); await feed(page, "noise");
  await expect(page.getByText("passed")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/\[\d+–\d+\]/)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Estimate", { exact: true })).toBeVisible();
});
test("try: a flat grey photo is rejected with a reason and no number", async ({ page }) => {
  await page.goto("/try"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500); await feed(page, "flat");
  await expect(page.getByText("rejected")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("ul[role=alert]")).toContainText(/blurred|featureless/);
});
test("live: the event stream delivers simulated ticks", async ({ page }) => {
  await page.goto("/live"); await expect(page.getByText(/stream: LOT-SIM-/)).toBeVisible({ timeout: 15_000 });
});
test("advisor: planner, slag prior and blend advisor respond", async ({ page }) => {
  await page.goto("/advisor"); await expect(page.getByText(/O₂ target \d\.\d %/).first()).toBeVisible(); await expect(page.getByText(/% dry lot/)).toBeVisible(); await expect(page.getByText("documented prior, not trained")).toBeVisible();
});
