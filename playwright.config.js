// playwright.config.js (ESM)
// Basic config for Playwright tests
/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  testDir: "./test",
  timeout: 10000,
  retries: 0,
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
  },
};

export default config;
