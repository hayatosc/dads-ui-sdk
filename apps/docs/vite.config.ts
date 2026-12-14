import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import mdx from 'fumadocs-mdx/vite';
import { codeToHtml } from 'shiki';
import { defineConfig, type Plugin } from 'vite';
import { buildRegistry } from '../../scripts/registry.ts';
import { buildShadcnRegistry, shadcnDir } from '../../scripts/registry-shadcn.ts';
import { siteUrl } from '../../scripts/site.ts';
import { clearApiCache, readComponentApi } from './api-reference.ts';
import { buildTextAssets } from './text-assets.ts';
import catalog from '../../packages/core/catalog.json';

const docsRoot = import.meta.dirname;
const demosRoot = resolve(docsRoot, 'src/demos');
const examplesRoot = resolve(docsRoot, 'src/examples');
const contentDir = resolve(docsRoot, 'content/docs');
const isStaticExport = process.env.DOCS_PRERENDER !== '0';

// Code sits on solid-gray-50; the theme's comment grey is 4.49:1 there, just under AA.
const codeTheme = {
  theme: 'github-light-high-contrast',
  colorReplacements: { '#66707b': '#57606a' },
} as const;

const VIRTUAL_EXAMPLE_META_ID = 'virtual:dads-example-meta';
const RESOLVED_VIRTUAL_EXAMPLE_META_ID = `\0${VIRTUAL_EXAMPLE_META_ID}`;
const VIRTUAL_API_ID = 'virtual:dads-api-reference';
const RESOLVED_VIRTUAL_API_ID = `\0${VIRTUAL_API_ID}`;
const VIRTUAL_EXAMPLE_CODE_ID = 'virtual:dads-example-code';
const RESOLVED_VIRTUAL_EXAMPLE_CODE_ID = `\0${VIRTUAL_EXAMPLE_CODE_ID}`;

function collectDocPaths(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const urls: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      urls.push(...collectDocPaths(full));
    } else if (entry.isFile() && /\.(mdx|md)$/.test(entry.name)) {
      const rel = relative(contentDir, full)
        .replace(/\\/g, '/')
        .replace(/\.(mdx|md)$/, '');
      if (rel === 'index') urls.push('/docs');
      else if (rel.endsWith('/index')) urls.push(`/docs/${rel.slice(0, -'/index'.length)}`);
      else urls.push(`/docs/${rel}`);
    }
  }
  return urls.sort();
}

function registryFiles(): Map<string, string> {
  const files = new Map<string, string>();
  for (const framework of ['react', 'vue'] as const) {
    const dir = `r/${framework}`;
    const { index, items } = buildRegistry(framework);
    files.set(`${dir}/registry.json`, JSON.stringify(index));
    for (const item of items) {
      files.set(`${dir}/${item.name}.json`, JSON.stringify(item));
    }
    // Dependencies are absolute URLs; point them at a local server to try a build before deploying.
    const shadcn = buildShadcnRegistry(framework, process.env.DADS_SITE_URL ?? siteUrl);
    files.set(`${shadcnDir}/${framework}/registry.json`, JSON.stringify(shadcn.index));
    for (const item of shadcn.items)
      files.set(`${shadcnDir}/${framework}/${item.name}.json`, JSON.stringify(item));
  }
  return files;
}

interface ExampleSource {
  react?: { code: string; previewPath: string };
  vue?: { code: string; previewPath: string };
}

function collectExampleIds(): string[] {
  const ids = new Set<string>();
  for (const base of [demosRoot, examplesRoot]) {
    const reactDir = resolve(base, 'react');
    const vueDir = resolve(base, 'vue');
    if (existsSync(reactDir)) {
      for (const file of readdirSync(reactDir)) {
        if (file.endsWith('.tsx')) ids.add(basename(file, '.tsx'));
      }
    }
    if (existsSync(vueDir)) {
      for (const file of readdirSync(vueDir)) {
        if (file.endsWith('.vue') && file !== 'Catalogue.vue') ids.add(basename(file, '.vue'));
      }
    }
  }
  return [...ids].sort();
}

/** Demos import the workspace packages; apps import the copies `dads add` writes. */
function asInstalled(code: string) {
  return code.replace(/(['"])@dads-ui\/(?:react|vue)\/([a-z0-9-]+)\1/g, '$1@/components/dads/$2$1');
}

function readExampleSource(id: string): ExampleSource | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  const reactDemo = resolve(demosRoot, 'react', `${id}.tsx`);
  const reactFallback = resolve(examplesRoot, 'react', `${id}.tsx`);
  const vueDemo = resolve(demosRoot, 'vue', `${id}.vue`);
  const vueFallback = resolve(examplesRoot, 'vue', `${id}.vue`);
  const source: ExampleSource = {};

  const reactFile = existsSync(reactDemo) ? reactDemo : reactFallback;
  if (existsSync(reactFile)) {
    source.react = {
      code: asInstalled(readFileSync(reactFile, 'utf8')),
      previewPath: `/preview/react/${id}`,
    };
  }
  const vueFile = existsSync(vueDemo) ? vueDemo : vueFallback;
  if (existsSync(vueFile)) {
    source.vue = {
      code: asInstalled(readFileSync(vueFile, 'utf8')),
      previewPath: `/preview/vue/${id}`,
    };
  } else if (id === 'combobox' || id === 'button') {
    const vueCatalogue = resolve(examplesRoot, 'vue/Catalogue.vue');
    if (existsSync(vueCatalogue)) {
      source.vue = {
        code: asInstalled(readFileSync(vueCatalogue, 'utf8')),
        previewPath: `/preview/vue/${id}`,
      };
    }
  }

  return source.react || source.vue ? source : null;
}

function buildExampleMeta(): Record<
  string,
  { react?: { previewPath: string }; vue?: { previewPath: string } }
> {
  const meta: Record<string, { react?: { previewPath: string }; vue?: { previewPath: string } }> =
    {};
  for (const id of collectExampleIds()) {
    const source = readExampleSource(id);
    if (!source) continue;
    const entry: { react?: { previewPath: string }; vue?: { previewPath: string } } = {};
    if (source.react) entry.react = { previewPath: source.react.previewPath };
    if (source.vue) entry.vue = { previewPath: source.vue.previewPath };
    meta[id] = entry;
  }
  return meta;
}

async function renderExampleJson(id: string): Promise<string | null> {
  const source = readExampleSource(id);
  if (!source) return null;
  const payload: {
    react?: { code: string; html: string; previewPath: string };
    vue?: { code: string; html: string; previewPath: string };
  } = {};

  if (source.react) {
    payload.react = {
      code: source.react.code,
      html: await codeToHtml(source.react.code.trimEnd(), { lang: 'tsx', ...codeTheme }),
      previewPath: source.react.previewPath,
    };
  }
  if (source.vue) {
    payload.vue = {
      code: source.vue.code,
      html: await codeToHtml(source.vue.code.trimEnd(), { lang: 'vue', ...codeTheme }),
      previewPath: source.vue.previewPath,
    };
  }
  return JSON.stringify(payload);
}

async function buildApiReference() {
  const reference: Record<string, Partial<Record<'react' | 'vue', unknown>>> = {};
  for (const { id } of catalog.components) {
    const entry: Partial<Record<'react' | 'vue', unknown>> = {};
    for (const framework of ['react', 'vue'] as const) {
      const api = readComponentApi(framework, id);
      if (!api) continue;
      const types = [api.declarations, ...api.components.flatMap((component) => component.extras)]
        .filter(Boolean)
        .join('\n\n');
      entry[framework] = {
        ...api,
        typesHtml: types ? await codeToHtml(types, { lang: 'ts', ...codeTheme }) : '',
      };
    }
    reference[id] = entry;
  }
  return reference;
}

function textAssets() {
  return buildTextAssets({
    contentDir,
    siteUrl,
    readApi: (id, framework) => readComponentApi(framework, id),
    readExample: (id) => {
      const source = readExampleSource(id);
      return source && { react: source.react?.code, vue: source.vue?.code };
    },
  });
}

function dadsDocsPlugin(): Plugin {
  return {
    name: 'dads-docs-assets',
    resolveId(id) {
      if (id === VIRTUAL_EXAMPLE_META_ID) return RESOLVED_VIRTUAL_EXAMPLE_META_ID;
      if (id === VIRTUAL_API_ID) return RESOLVED_VIRTUAL_API_ID;
      if (id === VIRTUAL_EXAMPLE_CODE_ID) return RESOLVED_VIRTUAL_EXAMPLE_CODE_ID;
      return undefined;
    },
    async load(id) {
      if (id === RESOLVED_VIRTUAL_EXAMPLE_META_ID) {
        return `export default ${JSON.stringify(buildExampleMeta())};`;
      }
      if (id === RESOLVED_VIRTUAL_EXAMPLE_CODE_ID) {
        const entries: string[] = [];
        for (const exampleId of collectExampleIds()) {
          const json = await renderExampleJson(exampleId);
          if (json) entries.push(`${JSON.stringify(exampleId)}: ${json}`);
        }
        return `export default {${entries.join(',')}};`;
      }
      if (id === RESOLVED_VIRTUAL_API_ID) {
        return `export default ${JSON.stringify(await buildApiReference())};`;
      }
      return undefined;
    },
    configureServer(server) {
      let cachedRegistry: Map<string, string> | undefined;
      const cachedExamples = new Map<string, string>();

      server.watcher.on('all', (_event, filePath) => {
        if (/\/(packages|licenses)\//.test(filePath)) cachedRegistry = undefined;
        if (/\/packages\/(react|vue|styles)\/src\//.test(filePath)) {
          clearApiCache();
          for (const environment of Object.values(server.environments)) {
            const module = environment.moduleGraph.getModuleById(RESOLVED_VIRTUAL_API_ID);
            if (module) environment.moduleGraph.invalidateModule(module);
          }
        }
        if (/\/src\/(demos|examples)\//.test(filePath)) {
          cachedExamples.clear();
          for (const environment of Object.values(server.environments)) {
            const module = environment.moduleGraph.getModuleById(RESOLVED_VIRTUAL_EXAMPLE_CODE_ID);
            if (module) environment.moduleGraph.invalidateModule(module);
          }
        }
      });

      server.middlewares.use('/r', (req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(404).end();
          return;
        }
        const json = (cachedRegistry ??= registryFiles()).get(`r${req.url?.split('?')[0]}`);
        res.writeHead(json ? 200 : 404, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        });
        res.end(json ?? 'null');
      });

      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0]?.slice(1) ?? '';
        if (!/^(?:llms(?:-full)?\.txt|sitemap\.xml|robots\.txt|docs\/.+\.md)$/.test(path)) {
          next();
          return;
        }
        const text = textAssets().get(path);
        if (!text) {
          next();
          return;
        }
        const type = path.endsWith('.xml')
          ? 'application/xml'
          : path.endsWith('.md')
            ? 'text/markdown'
            : 'text/plain';
        res.writeHead(200, {
          'Content-Type': `${type}; charset=utf-8`,
          'Cache-Control': 'no-cache',
        });
        res.end(text);
      });

      server.middlewares.use('/examples', async (req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(404).end();
          return;
        }
        const pathname = req.url?.split('?')[0] ?? '';
        const match = /^\/([a-z0-9-]+)\.json$/.exec(pathname);
        if (!match?.[1]) {
          res.writeHead(404).end('null');
          return;
        }
        const id = match[1];
        let json = cachedExamples.get(id);
        if (!json) {
          const rendered = await renderExampleJson(id);
          if (!rendered) {
            res.writeHead(404).end('null');
            return;
          }
          json = rendered;
          cachedExamples.set(id, json);
        }
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        });
        res.end(json);
      });
    },
    async generateBundle() {
      if (this.environment?.name !== 'client') return;
      for (const [fileName, source] of registryFiles()) {
        this.emitFile({ type: 'asset', fileName, source });
      }
      for (const [fileName, source] of textAssets()) {
        this.emitFile({ type: 'asset', fileName, source });
      }
      for (const id of collectExampleIds()) {
        const json = await renderExampleJson(id);
        if (json) {
          this.emitFile({ type: 'asset', fileName: `examples/${id}.json`, source: json });
        }
      }
    },
  };
}

const prerenderPages = [{ path: '/' }, ...collectDocPaths(contentDir).map((path) => ({ path }))];

export default defineConfig({
  root: docsRoot,
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': resolve(docsRoot, 'src'),
      'fumadocs-mdx:collections': resolve(docsRoot, '.source'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 4322,
    strictPort: true,
    allowedHosts: true,
  },
  plugins: [
    dadsDocsPlugin(),
    mdx(await import('./source.config.ts')),
    tailwindcss(),
    cloudflare({
      viteEnvironment: { name: 'ssr' },
    }),
    tanstackStart({
      prerender: isStaticExport
        ? {
            enabled: true,
            autoSubfolderIndex: true,
            crawlLinks: false,
            failOnError: true,
          }
        : undefined,
      pages: isStaticExport ? prerenderPages : undefined,
    }),
    viteReact(),
    vue(),
  ],
});
