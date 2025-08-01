const { test, expect } = require("@playwright/test");

test("Footer is present on landing page", async ({ page }) => {
  await page.goto("http://localhost:5173");
  await expect(page.locator("footer")).toBeVisible();
});
