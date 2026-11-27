import { chromium, defineConfig } from '@playwright/test';

const port = Number(process.env.DADS_BROWSER_PORT ?? 4317);
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: './tests/browser',
  workers: Number(process.env.DADS_TEST_WORKERS ?? 3),
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      executablePath: process.env.CHROME_PATH ?? chromium.executablePath(),
      args: ['--enable-blink-features=WebMCP'],
    },
  },
  webServer: {
    command: `bun run build --mode e2e --outDir .artifacts/browser-site && bun run vite preview --outDir .artifacts/browser-site --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
