const { test, expect } = require('@playwright/test');

test('Landing page loads and shows logo', async ({ page }) => {
  await page.goto('http://localhost:5173');
  // Logo is in header, alt contains 'Logo'
  await expect(page.locator('header img[alt*="Logo"]')).toBeVisible();
});
