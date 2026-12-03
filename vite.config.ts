import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { buildRegistry } from './scripts/registry.ts';

function registryFiles() {
  const files = new Map<string, string>();
  for (const framework of ['react', 'vue'] as const) {
    const dir = framework === 'react' ? 'r' : 'r/vue';
    const { index, items } = buildRegistry(framework);
    files.set(`${dir}/registry.json`, JSON.stringify(index));
    for (const item of items) files.set(`${dir}/${item.name}.json`, JSON.stringify(item));
  }
  return files;
}

export default defineConfig({
  appType: 'mpa',
  build: { rolldownOptions: { input: ['index.html', 'vue/index.html'] } },
  server: { host: '127.0.0.1', port: 4321, strictPort: true },
  preview: { host: '127.0.0.1', port: 4321, strictPort: true },
  plugins: [
    react(),
    vue(),
    tailwind(),
    {
      name: 'dads-registry',
      configureServer(server) {
        let files: ReturnType<typeof registryFiles> | undefined;
        server.watcher.on('all', (_event, path) => {
          if (/\/(packages|licenses)\//.test(path)) files = undefined;
        });
        server.middlewares.use('/r', (req, res) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(404).end();
            return;
          }
          const json = (files ??= registryFiles()).get(`r${req.url?.split('?')[0]}`);
          res.writeHead(json ? 200 : 404, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
          });
          res.end(json ?? 'null');
        });
      },
      generateBundle() {
        for (const [fileName, source] of registryFiles())
          this.emitFile({ type: 'asset', fileName, source });
      },
    },
  ],
});
