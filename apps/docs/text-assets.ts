import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import catalog from '../../packages/core/catalog.json';
import type { FrameworkApi } from './api-reference.ts';
import { importLine } from './src/lib/api-import.ts';

/**
 * Plain-text views of the docs for AI assistants and crawlers: llms.txt, llms-full.txt, one
 * Markdown file per page, sitemap.xml and robots.txt. MDX components become Markdown, so
 * the pages read the same without the site's scripts.
 */

interface MetaFile {
  pages: string[];
}

export interface DocEntry {
  /** Site path, such as /docs/components/button. */
  url: string;
  title: string;
  description: string;
  group?: string;
  body: string;
}

export interface ExampleCode {
  react?: string | undefined;
  vue?: string | undefined;
}

const groupLabels: Record<string, string> = {
  display: '表示・情報',
  forms: '入力・選択',
  interaction: '操作・移動',
};

function parseFrontmatter(source: string) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(source);
  const fields: Record<string, string> = {};
  if (!match?.[1]) return { fields, body: source };
  for (const line of match[1].split('\n')) {
    const field = /^(\w+):\s*(.*)$/.exec(line);
    if (field?.[1] && field[2] !== undefined)
      fields[field[1]] = field[2].replace(/^'(.*)'$|^"(.*)"$/, '$1$2').replace(/''/g, "'");
  }
  return { fields, body: source.slice(match[0].length) };
}

/** Pages in sidebar order, following each folder's meta.json. */
export function readDocs(contentDir: string): DocEntry[] {
  const entries: DocEntry[] = [];
  const visit = (dir: string, urlBase: string) => {
    const meta: MetaFile = JSON.parse(readFileSync(resolve(dir, 'meta.json'), 'utf8'));
    const pages = meta.pages.filter((page) => !page.startsWith('---'));
    if (!pages.includes('index') && existsSync(resolve(dir, 'index.mdx'))) pages.unshift('index');
    for (const page of pages) {
      const folder = resolve(dir, page);
      if (existsSync(resolve(folder, 'meta.json'))) {
        visit(folder, `${urlBase}/${page}`);
        continue;
      }
      const source = readFileSync(resolve(dir, `${page}.mdx`), 'utf8');
      const { fields, body } = parseFrontmatter(source);
      entries.push({
        url: page === 'index' ? urlBase : `${urlBase}/${page}`,
        title: fields.title ?? page,
        description: fields.description ?? '',
        ...(fields.group && { group: fields.group }),
        body,
      });
    }
  };
  visit(contentDir, '/docs');
  return entries;
}

function apiMarkdown(id: string, framework: 'react' | 'vue', api: FrameworkApi) {
  const parts = [
    `### ${framework === 'react' ? 'React' : 'Vue'}`,
    fence('ts', importLine(id, api.exports)),
  ];
  const defaults = api.components.flatMap((component) =>
    component.defaults.map(
      (entry) => `| ${component.name} | \`${entry.name}\` | \`${entry.value}\` |`,
    ),
  );
  if (defaults.length)
    parts.push(
      ['| コンポーネント | プロパティ | 既定値 |', '| --- | --- | --- |', ...defaults].join('\n'),
    );
  const types = [api.declarations, ...api.components.flatMap((component) => component.extras)]
    .filter(Boolean)
    .join('\n\n');
  if (types) parts.push(fence('ts', types));
  return parts.join('\n\n');
}

function fence(lang: string, code: string) {
  const ticks = code.includes('```') ? '````' : '```';
  return `${ticks}${lang}\n${code.trimEnd()}\n${ticks}`;
}

export interface TextAssetOptions {
  contentDir: string;
  siteUrl: string;
  readExample: (id: string) => ExampleCode | null;
  readApi: (id: string, framework: 'react' | 'vue') => FrameworkApi | null;
}

export function buildTextAssets({ contentDir, siteUrl, readExample, readApi }: TextAssetOptions) {
  const docs = readDocs(contentDir);
  const components = docs.filter((doc) => doc.group);

  const toMarkdown = (doc: DocEntry) => {
    const body = doc.body
      .replace(/<ComponentShowcase id="([a-z0-9-]+)"[^>]*\/>/g, (_, id: string) => {
        const example = readExample(id);
        const parts = [];
        if (example?.react) parts.push(`### React の使用例\n\n${fence('tsx', example.react)}`);
        if (example?.vue) parts.push(`### Vue の使用例\n\n${fence('vue', example.vue)}`);
        return parts.join('\n\n');
      })
      .replace(
        /<InstallCommand id="([a-z0-9-]+)"\s*\/>/g,
        (_, id: string) =>
          `${fence('sh', `npx @dads-ui/cli@latest add ${id}`)}\n\nshadcn CLI の場合:\n\n${fence(
            'sh',
            `npx shadcn@latest add ${siteUrl}/r/shadcn/react/${id}.json\nnpx shadcn-vue@latest add ${siteUrl}/r/shadcn/vue/${id}.json`,
          )}`,
      )
      .replace(/<ComponentApi id="([a-z0-9-]+)"\s*\/>/g, (_, id: string) =>
        (['react', 'vue'] as const)
          .flatMap((framework) => {
            const api = readApi(id, framework);
            if (!api) return [];
            return [apiMarkdown(id, framework, api)];
          })
          .join('\n\n'),
      )
      .replace(/<ComponentAccessibility id="([a-z0-9-]+)"\s*\/>/g, (_, id: string) => {
        const entry = catalog.components.find((component) => component.id === id);
        return entry
          ? `${entry.behavior}\n\n${entry.verify.map((item) => `- ${item}`).join('\n')}`
          : '';
      })
      .replace(/<InstallCommand init\s*\/>/g, fence('sh', 'npx @dads-ui/cli@latest init'))
      .replace(/<InstallCommand args="([^"]+)"\s*\/>/g, (_, args: string) =>
        fence('sh', `npx @dads-ui/cli@latest ${args}`),
      )
      .replace(/<ComponentDirectory\s*\/>/g, () =>
        Object.entries(groupLabels)
          .map(
            ([group, label]) =>
              `## ${label}\n\n${components
                .filter((component) => component.group === group)
                .map(
                  (component) =>
                    `- [${component.title}](${siteUrl}${component.url}.md): ${component.description}`,
                )
                .join('\n')}`,
          )
          .join('\n\n'),
      )
      .replace(
        /<TokenSwatchGrid\s*\/>/g,
        `トークンの値は ${siteUrl}/r/react/dads-theme.json の tokens.css を参照してください。`,
      )
      .replace(/\]\((\/[^)\s]*)\)/g, (_, path: string) => `](${siteUrl}${path})`);
    const prose = body.replace(/(`{3,})[\s\S]*?\1/g, '').replace(/(`+)[^`]*?\1/g, '');
    if (/<[A-Z]\w*/.test(prose)) throw Error(`${doc.url}: convert its MDX components to Markdown`);
    return `# ${doc.title}\n\n> ${doc.description}\n\nURL: ${siteUrl}${doc.url}\n\n${body.trim()}\n`;
  };

  const files = new Map<string, string>();
  const pages = docs.map((doc) => ({ doc, markdown: toMarkdown(doc) }));
  for (const { doc, markdown } of pages)
    files.set(`${doc.url === '/docs' ? '/docs/index' : doc.url}.md`.slice(1), markdown);

  const guides = docs.filter((doc) => !doc.group);
  const link = (doc: DocEntry) =>
    `- [${doc.title}](${siteUrl}${doc.url === '/docs' ? '/docs/index' : doc.url}.md): ${doc.description}`;
  files.set(
    'llms.txt',
    `# DADS UI Registry

> デジタル庁デザインシステム（DADS）準拠の React 19 / Vue 3 コンポーネントを、Tailwind CSS 4 のソースコードとしてアプリへ取り込む非公式レジストリです。\`npx @dads-ui/cli@latest init\` のあと \`npx @dads-ui/cli@latest add <name>\` で、コンポーネントと DADS・アクセシビリティの契約テストを src/components/dads/ にコピーします。shadcn CLI（${siteUrl}/r/shadcn/react/<name>.json）と shadcn-vue CLI（${siteUrl}/r/shadcn/vue/<name>.json）にも対応しています。

コンポーネントは取り込んだ後 \`import { Button } from '@/components/dads/button'\` のように各ディレクトリの index から読み込みます。色・文字・角丸・影には DADS のトークン名のクラス（bg-key-900、text-std-16N-170、rounded-8、shadow-1 など）を使います。

## ガイド

${guides.map(link).join('\n')}

## コンポーネント

${components.map(link).join('\n')}

## レジストリ

- [React レジストリ](${siteUrl}/r/react/registry.json): dads CLI 用の一覧
- [Vue レジストリ](${siteUrl}/r/vue/registry.json): dads CLI 用の一覧
- [shadcn 形式（React）](${siteUrl}/r/shadcn/react/registry.json)
- [shadcn 形式（Vue）](${siteUrl}/r/shadcn/vue/registry.json)

## Optional

- [全ドキュメント（1 ファイル）](${siteUrl}/llms-full.txt)
- [デジタル庁デザインシステム（公式）](https://design.digital.go.jp/dads/)
`,
  );
  files.set('llms-full.txt', pages.map(({ markdown }) => markdown).join('\n---\n\n'));

  const urls = ['/', ...docs.map((doc) => doc.url)];
  files.set(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${siteUrl}${url}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  files.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  return files;
}
