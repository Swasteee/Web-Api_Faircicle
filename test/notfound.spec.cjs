const { test, expect } = require("@playwright/test");

test("404 page for unknown route", async ({ page }) => {
  await page.goto("http://localhost:5173/unknown-page");
  await expect(page.locator("text=Page Not Found")).toBeVisible();
});
