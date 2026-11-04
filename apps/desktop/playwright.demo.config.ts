import { defineConfig, devices } from '@playwright/test';
const external = process.env.DEMO_BASE_URL;
export default defineConfig({
 testDir: './tests/demo', workers: 1, timeout: 30000,
 reporter: [['list'], ['html', { outputFolder: 'demo-report', open: 'never' }]],
 outputDir: 'demo-results',
 use: { baseURL: external || 'http://127.0.0.1:5188', locale: 'pt-BR', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
 projects: [{ name: 'desktop', use: { viewport: { width: 1440, height: 900 } } }, { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } }],
 webServer: external ? undefined : { command: 'pnpm exec vite preview --outDir dist-demo --host 127.0.0.1 --port 5188 --strictPort', url: 'http://127.0.0.1:5188', reuseExistingServer: false },
});
