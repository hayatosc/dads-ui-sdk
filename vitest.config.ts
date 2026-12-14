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
      'cn/config',
      'react',
      'react/jsx-runtime',
      'react-dom',
      'react-dom/client',
      'react-dom/server.browser',
      'axe-core',
      'vue',
      'vue/server-renderer',
      'vitest-browser-react',
      'vitest-browser-vue',
      '@ui-sdk/react/menu',
      '@ui-sdk/react/progress',
      '@ui-sdk/react/scroll-area',
      '@ui-sdk/vue/calendar',
      '@ui-sdk/vue/combobox',
      '@ui-sdk/vue/date-picker',
      '@ui-sdk/vue/navigation-menu',
      '@ui-sdk/vue/menu',
      '@ui-sdk/vue/popover',
      '@ui-sdk/vue/pagination',
      '@ui-sdk/vue/progress',
      '@ui-sdk/vue/switch',
      '@ui-sdk/vue/tabs',
    ],
  },
  test: {
    include: [
      'packages/{react,vue}/src/*/*.test.{ts,tsx}',
      'tests/components/*.test.tsx',
      'tests/vue/*.test.ts',
    ],
    setupFiles: ['./apps/docs/src/styles/preview/catalogue.css'],
    maxWorkers: 3,
    browser: {
      enabled: true,
      headless: true,
      commands: {
        async emulateMedia(
          { page },
          options: {
            reducedMotion?: 'reduce' | 'no-preference' | null;
            forcedColors?: 'active' | 'none' | null;
            colorScheme?: 'light' | 'dark' | 'no-preference' | null;
          },
        ) {
          await page.emulateMedia(options);
        },
        async renderSearchBox(
          { project },
          modelValue: string | null,
          defaultValue: string | null,
          scope?: unknown,
        ) {
          const fixture = await project.import<unknown>('/tests/vue/search-box.ssr.ts');
          if (
            !fixture ||
            typeof fixture !== 'object' ||
            !('renderSearchBox' in fixture) ||
            typeof fixture.renderSearchBox !== 'function'
          ) {
            throw new Error('Expected the SearchBox SSR fixture');
          }
          const html: unknown = await fixture.renderSearchBox(modelValue, defaultValue, scope);
          if (typeof html !== 'string') throw new Error('Expected SearchBox SSR markup');
          return html;
        },
      },
      provider: playwright({
        launchOptions: { executablePath: process.env.CHROME_PATH ?? chromium.executablePath() },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
