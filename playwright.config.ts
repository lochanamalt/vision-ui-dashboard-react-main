import { defineConfig, devices } from '@playwright/test';

// A dedicated port and --ignore-lock, so the suite always serves this build even when another dev or preview server
// for the project is already running.
const PORT = 4517;

export default defineConfig({
    testDir: 'e2e',
    forbidOnly: !!process.env.CI,
    reporter: process.env.CI ? 'github' : 'list',
    use: {
        baseURL: `http://localhost:${PORT}`,
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
        { name: 'mobile', use: { ...devices['Pixel 7'] } },
    ],
    // The smoke test runs against a production build, not the dev server. Placeholders are allowed so it can run while
    // content is incomplete.
    webServer: {
        command: `npm run build:allow-placeholders && npm run preview -- --port ${PORT} --ignore-lock`,
        port: PORT,
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
