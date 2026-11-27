import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwind()],
  cacheDir: '.artifacts/vite',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
});
