import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_URL || "http://127.0.0.1:3150";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    channel: process.env.CHROME_CHANNEL,
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm start -- --hostname 127.0.0.1 --port 3150",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
