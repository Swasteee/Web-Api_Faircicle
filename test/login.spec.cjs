const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.context().clearCookies();
});

test('Login page loads', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await expect(page.locator('[data-testid="login-heading"]')).toBeVisible({ timeout: 15000 });
});

test('Login form has email and password fields', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await expect(page.locator('[data-testid="login-email"]')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('[data-testid="login-password"]')).toBeVisible({ timeout: 15000 });
});






