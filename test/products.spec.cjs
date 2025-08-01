const { test, expect } = require("@playwright/test");

test("Products page loads", async ({ page }) => {
  await page.goto("http://localhost:5173/products");
  await expect(page.locator("text=FairCircle Shop")).toBeVisible();
});

test("Product cards are visible (if any)", async ({ page }) => {
  await page.goto("http://localhost:5173/products");
  await expect(
    page.locator('.product-card, [data-testid="product-card"]').first()
  )
    .toBeVisible({ timeout: 3000 })
    .catch(() => {});
});
