import { defineConfig, devices } from "@playwright/test";
import {config} from "dotenv";

config({path: ".env.test"});

export default defineConfig({
  testDir: "./tests",

  fullyParallel: false,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  workers: 1,

  timeout: 30000,

  expect: {
    timeout: 10000,
  },

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  outputDir: "test-results",

  use: {
    baseURL: "http://127.0.0.1:5174",

    headless: true,

    screenshot: "only-on-failure",

    video: "retain-on-failure",

    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: {
    command: "npm run dev -- --mode test --host 127.0.0.1 --port 5174 --strictPort",

    url: "http://127.0.0.1:5174",

    reuseExistingServer: false,

    timeout: 120000,
  },
});