import { defineConfig, devices } from "@playwright/test";

import dotenv from "dotenv";
import path from "path";

// Load the application environment, so URL_ROOT and the S3/DB settings are shared.
dotenv.config({ path: path.resolve(__dirname, ".env"), quiet: true });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
    testDir: "tests/tests",
    /* Fail the build on CI if you accidentally left test.only in the source code. */
    forbidOnly: !!process.env.CI,
    retries: 1,
    expect: {
        timeout: 10000
    },
    timeout: 60000, // Registration form submissions can be slow.
    reporter: [["html", { open: "never" }]],

    use: {
        baseURL: process.env.URL_ROOT || "http://localhost:3000",
        trace: "on-first-retry"
    },

    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] }
        }

        /*
        {
          name: "firefox",
          use: { ...devices["Desktop Firefox"] }
        },

        {
          name: "webkit",
          use: { ...devices["Desktop Safari"] },
        },
        */
    ]
});
