const { test, expect } = require("@playwright/test");

test("Artisans page loads", async ({ page }) => {
  await page.goto("http://localhost:5173/artisans");
  await expect(page.locator("text=Meet Our Artisans")).toBeVisible();
});

test("Artisans page shows search bar and specialty filter", async ({
  page,
}) => {
  await page.goto("http://localhost:5173/artisans");
  await expect(
    page.locator('input[placeholder="Search artisans by name or specialty..."]')
  ).toBeVisible();
  await expect(page.locator("select")).toBeVisible();
});

test("Artisans page shows loading state", async ({ page }) => {
  await page.route("**/api/**", (route) =>
    setTimeout(() => route.continue(), 1000)
  );
  await page.goto("http://localhost:5173/artisans");
  await expect(page.locator("text=Loading artisans...")).toBeVisible();
});

test("Artisans page shows no results message if no artisans", async ({
  page,
}) => {
  await page.route("**/api/**", (route) =>
    route.fulfill({ status: 200, body: JSON.stringify({ artisans: [] }) })
  );
  await page.goto("http://localhost:5173/artisans");
  await expect(page.locator("text=No artisans found")).toBeVisible();
});

test("Artisans page shows at least one artisan card if data exists", async ({
  page,
}) => {
  // Mock a single artisan response
  await page.route("**/api/**", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({
        artisans: [
          {
            _id: "1",
            shopName: "Test Shop",
            userId: { fullName: "Test User", avatar: "" },
            specialty: "Pottery",
            location: "Test City",
          },
        ],
      }),
    })
  );
  await page.goto("http://localhost:5173/artisans");
  await expect(page.locator("text=Test Shop")).toBeVisible();
  await expect(page.locator("text=Test City")).toBeVisible();
  await expect(page.locator("text=View Profile")).toBeVisible();
  await expect(page.locator("text=Shop Now")).toBeVisible();
});
