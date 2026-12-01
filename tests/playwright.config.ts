import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    use: { baseURL: 'http://127.0.0.1:4179' },
    projects: [
        { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
        { name: 'mobile', use: { viewport: { width: 320, height: 780 } } },
    ],
    webServer: {
        command: 'npm run preview -- --host 127.0.0.1 --port 4179',
        url: 'http://127.0.0.1:4179/places',
    },
});
