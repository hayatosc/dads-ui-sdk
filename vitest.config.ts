import tailwind from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { chromium } from 'playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tailwind()],
  cacheDir: '.artifacts/vitest-vite',
  optimizeDeps: {
    include: ['cn', 'react', 'react/jsx-runtime', 'react-dom/client', 'vitest-browser-react', '@ui-sdk/react/progress', '@ui-sdk/react/scroll-area'],
  },
  test: {
    include: ['tests/components/*.test.tsx'],
    setupFiles: ['./tests/components/setup.ts'],
    includeTaskLocation: true,
    attachmentsDir: '.artifacts/components/attachments',
    reporters: ['default', 'json'],
    outputFile: { json: '.artifacts/components/results.json' },
    maxWorkers: 3,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({ launchOptions: { executablePath: process.env.CHROME_PATH ?? chromium.executablePath() } }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
