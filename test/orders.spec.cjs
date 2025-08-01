const { test, expect } = require("@playwright/test");

test("Orders page loads", async ({ page }) => {
  await page.goto("http://localhost:5173/orders");
  await expect(page.locator("text=Orders")).toBeVisible();
});
