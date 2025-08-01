const { test, expect } = require("@playwright/test");

test("Contacts page loads", async ({ page }) => {
  await page.goto("http://localhost:5173/contacts");
  await expect(page.locator("text=Contacts")).toBeVisible();
});
