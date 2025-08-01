const { test, expect } = require('@playwright/test');

test('Profile page loads', async ({ page }) => {
  await page.goto('http://localhost:5173/profile');
  await expect(page.locator('text=Profile')).toBeVisible();
});
