import { test, expect } from "@playwright/test";
test("mobile: no horizontal overflow on key pages", async ({ page }) => {
  for (const r of ["/", "/live", "/boiler", "/advisor", "/passport/LOT-DEMO-0042", "/business"]) {
    await page.goto(r);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, r).toBeLessThanOrEqual(1);
  }
});
