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
    command: `node ./node_modules/wrangler/bin/wrangler.js dev --config dist/server/wrangler.json --port ${port} --ip 127.0.0.1 --inspector-port 0 --log-level error --show-interactive-dev-session=false`,
    cwd: './apps/docs',
    url: `${baseURL}/r/react/registry.json`,
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
