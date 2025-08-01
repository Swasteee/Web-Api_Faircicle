const { test, expect } = require("@playwright/test");

test("Cart page loads", async ({ page }) => {
  await page.goto("http://localhost:5173/cart");
  await expect(page.locator('[data-testid="cart-heading"]')).toBeVisible();
});

test("Cart page shows empty cart message if no items", async ({ page }) => {
  await page.goto("http://localhost:5173/cart");
  await expect(page.locator('[data-testid="cart-empty"]')).toBeVisible();
  await expect(page.locator('[data-testid="cart-empty-title"]')).toBeVisible();
  await expect(
    page.locator('[data-testid="cart-empty-shop-btn"]')
  ).toBeVisible();
});
