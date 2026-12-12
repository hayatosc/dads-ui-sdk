import type { Framework, RegistryItem } from '../packages/cli/src/schema.ts';
import { buildRegistry, registryName } from './registry.ts';
import { repoUrl, siteUrl } from './site.ts';

/**
 * The registry in the shadcn registry-item format, so that `shadcn add` (React) and
 * `shadcn-vue add` (Vue) can install the components without the dads CLI. Contract tests
 * stay with the dads CLI: they need its browser-mode Vitest setup.
 */
export const shadcnDir = 'r/shadcn';

const itemSchema = 'https://ui.shadcn.com/schema/registry-item.json';
const indexSchema = 'https://ui.shadcn.com/schema/registry.json';
/** Placed under the app's source root, the same layout as `dads add` writes. */
const componentsRoot = 'components/dads';
const excluded = new Set(['dads-testing']);

export interface ShadcnFile {
  path: string;
  type: 'registry:file';
  target: string;
  content?: string;
}

export interface ShadcnItem {
  $schema?: string;
  name: string;
  type: 'registry:ui' | 'registry:lib';
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: ShadcnFile[];
  css?: Record<string, Record<string, never>>;
  docs?: string;
}

export function shadcnItemUrl(framework: Framework, name: string, origin = siteUrl) {
  return `${origin}/${shadcnDir}/${framework}/${name}.json`;
}

const layers = '@layer ui-sdk, theme, base, components, utilities';
const themeImport = `@import "./${componentsRoot}/dads-theme/dads-theme.css"`;
const testsNote = `Contract tests and class linting come with the dads CLI: ${siteUrl}/docs/installation`;

/**
 * shadcn adds these rules to the app's Tailwind stylesheet; the import is relative to it, which
 * matches a stylesheet at the source root such as src/index.css. shadcn-vue writes a layer
 * statement after the imports, where it would rank ui-sdk above Tailwind's utilities, so Vue
 * apps add the cascade order themselves.
 */
function themeWiring(framework: Framework): Pick<ShadcnItem, 'css' | 'docs'> {
  const pathNote = `The DADS theme is imported in your Tailwind stylesheet as ./${componentsRoot}/dads-theme/dads-theme.css; if that stylesheet is not at your source root, fix the path.`;
  if (framework === 'react')
    return { css: { [layers]: {}, [themeImport]: {} }, docs: `${pathNote} ${testsNote}` };
  return {
    css: { [themeImport]: {} },
    docs: `Add \`${layers};\` as the first line of your Tailwind stylesheet so that Tailwind's utilities override the headless components. ${pathNote} ${testsNote}`,
  };
}

function convert(framework: Framework, item: RegistryItem, origin: string): ShadcnItem {
  const files = item.files
    .filter((file) => file.role === 'source')
    .map((file) => ({
      path: `${item.name}/${file.path}`,
      type: 'registry:file' as const,
      target: `${componentsRoot}/${item.name}/${file.path}`,
      content: file.content,
    }));
  const registryDependencies = item.registryDependencies
    .filter((name) => !excluded.has(name))
    .map((name) => shadcnItemUrl(framework, name, origin));
  return {
    $schema: itemSchema,
    name: item.name,
    type: item.kind === 'component' ? 'registry:ui' : 'registry:lib',
    title: item.title,
    description: item.description,
    ...(item.dependencies.length && { dependencies: item.dependencies }),
    ...(registryDependencies.length && { registryDependencies }),
    files,
    ...(item.name === 'dads-theme' && themeWiring(framework)),
  };
}

export function buildShadcnRegistry(framework: Framework, origin = siteUrl) {
  const items = buildRegistry(framework)
    .items.filter((item) => !excluded.has(item.name))
    .map((item) => convert(framework, item, origin));
  const index = {
    $schema: indexSchema,
    name: registryName,
    homepage: siteUrl,
    repository: repoUrl,
    items: items.map(({ $schema: _schema, files, ...item }) => ({
      ...item,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  };
  return { index, items };
}
