import tailwind from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { chromium } from 'playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue(), tailwind()],
  optimizeDeps: {
    include: [
      'cn',
      'react',
      'react/jsx-runtime',
      'react-dom/client',
      'vue',
      'vue/server-renderer',
      'vitest-browser-react',
      'vitest-browser-vue',
      '@ui-sdk/react/progress',
      '@ui-sdk/react/scroll-area',
      '@ui-sdk/vue/combobox',
      '@ui-sdk/vue/navigation-menu',
      '@ui-sdk/vue/menu',
      '@ui-sdk/vue/popover',
      '@ui-sdk/vue/pagination',
      '@ui-sdk/vue/progress',
      '@ui-sdk/vue/tabs',
    ],
  },
  test: {
    include: ['tests/components/*.test.tsx', 'tests/vue/*.test.ts'],
    setupFiles: ['./app/style.css'],
    maxWorkers: 3,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: { executablePath: process.env.CHROME_PATH ?? chromium.executablePath() },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
