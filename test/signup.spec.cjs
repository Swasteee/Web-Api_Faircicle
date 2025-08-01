const { test, expect } = require('@playwright/test');

test('Signup page loads', async ({ page }) => {
  await page.goto('http://localhost:5173/register');
  await expect(page.locator('h1')).toContainText(/sign up/i);
});

test('Signup form has name, email, and password fields', async ({ page }) => {
  await page.goto('http://localhost:5173/register');
  await expect(page.locator('[data-testid="signup-fullname"]')).toBeVisible();
  await expect(page.locator('[data-testid="signup-email"]')).toBeVisible();
  await expect(page.locator('[data-testid="signup-phone"]')).toBeVisible();
  await expect(page.locator('[data-testid="signup-password"]')).toBeVisible();
  await expect(page.locator('[data-testid="signup-confirm-password"]')).toBeVisible();
  await expect(page.locator('[data-testid="signup-button"]')).toBeVisible();
});

test.beforeEach(async ({ page }) => {
  await page.context().clearCookies();
});
