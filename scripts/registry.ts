import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { registryItemSchema, registrySchema } from '@shadcn/registry/schema';
import { parse as parseSfc } from '@vue/compiler-sfc';
import { parseSync } from 'vite';
import manifest from '../package.json' with { type: 'json' };
import catalog from '../packages/core/catalog.json' with { type: 'json' };
import { tailwindCss, theme, variablesCss } from './tokens.ts';
import { tailwindDirectives } from './registry-theme.ts';

const repoRoot = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8');
const stem = (path: string) => basename(path).replace(/\..*$/, '');
const versions = new Map(Object.entries(manifest.dependencies));
const guides = new Map(catalog.components.map((component) => [component.id, component]));

export function sourceImports(path: string, content: string) {
  function scan(filename: string, source: string, offset: number) {
    const parsed = parseSync(filename, source, { sourceType: 'module' });
    if (parsed.errors.length)
      throw Error(`${path}: ${parsed.errors.map((error) => error.message).join('; ')}`);
    return parsed.program.body.flatMap((node) => {
      if (!('source' in node) || !node.source) return [];
      const { value, start, end } = node.source;
      return [{ name: value, start: offset + start, end: offset + end }];
    });
  }
  if (!path.endsWith('.vue')) return scan(path, content, 0);
  const { descriptor, errors } = parseSfc(content, {
    filename: path,
    templateParseOptions: { prefixIdentifiers: false },
  });
  if (errors.length) throw Error(`${path}: ${errors.join('; ')}`);
  return [descriptor.script, descriptor.scriptSetup]
    .flatMap((block) =>
      block ? scan(`${path}.${block.lang ?? 'js'}`, block.content, block.loc.start.offset) : [],
    )
    .sort((a, b) => a.start - b.start);
}

const ariaDisabledItem = 'aria-disabled';
const ariaDisabledSource = `packages/core/src/${ariaDisabledItem}.ts`;
const stylePresetsItem = 'style-presets';
const stylePresetsSource = 'packages/styles/src/presets.styles.ts';

type RegistryImport =
  | { kind: 'sibling'; path: string; specifier?: string }
  | { kind: 'item'; id: string; specifier?: string }
  | { kind: 'packages'; dependencies: readonly string[] };

function resolveImport(
  framework: 'react' | 'vue',
  adapterDir: string,
  adapterFiles: ReadonlySet<string>,
  owner: string,
  path: string,
  name: string,
): RegistryImport {
  if (name === '@dads-ui/styles/theme.css')
    return { kind: 'item', id: 'dads-theme', specifier: './dads-theme.css' };
  if (name === '@dads-ui/styles/dads-cn')
    return { kind: 'item', id: 'dads-cn', specifier: './dads-cn' };
  if (
    name === `@dads-ui/core/${ariaDisabledItem}` ||
    (dirname(path) === dirname(ariaDisabledSource) && name === `./${ariaDisabledItem}`)
  )
    return { kind: 'item', id: ariaDisabledItem, specifier: `./${ariaDisabledItem}` };
  if (dirname(path) === dirname(stylePresetsSource) && name === './presets.styles')
    return { kind: 'item', id: stylePresetsItem };
  if (name.startsWith('@dads-ui/')) {
    const [, layer, key] = name.split('/');
    if (
      (layer !== 'styles' && layer !== 'core') ||
      !key ||
      !/^[a-z][a-z0-9.-]*$/.test(key) ||
      name !== `@dads-ui/${layer}/${key}`
    )
      throw Error(`${path}: unsupported workspace import ${name}`);
    const sibling = layer === 'styles' ? `${key}.styles` : key;
    return {
      kind: 'sibling',
      path: `packages/${layer}/src/${sibling}.ts`,
      specifier: `./${sibling}`,
    };
  }
  if (name.startsWith('./')) {
    const target = name.slice(2);
    if (dirname(path) !== adapterDir)
      return { kind: 'sibling', path: `${dirname(path)}/${target}.ts` };
    const file = [target, `${target}.ts`, `${target}.tsx`, `${target}.vue`].find((candidate) =>
      adapterFiles.has(candidate),
    );
    if (!file) throw Error(`${path}: unresolved ${name}`);
    const id = stem(file);
    return id === owner ? { kind: 'sibling', path: `${adapterDir}/${file}` } : { kind: 'item', id };
  }
  const pkg = name
    .split('/')
    .slice(0, name.startsWith('@') ? 2 : 1)
    .join('/');
  if (pkg === 'react' || pkg === 'react-dom' || pkg === 'vue')
    return { kind: 'packages', dependencies: [] };
  const version = versions.get(pkg);
  if (!version) throw Error(`${path}: unpinned dependency ${pkg}`);
  const dependencies = [`${pkg}@${version}`];
  if (pkg === `@ui-sdk/${framework}`)
    dependencies.push(`@ui-sdk/core@${manifest.dependencies['@ui-sdk/core']}`);
  return { kind: 'packages', dependencies };
}

export function buildRegistry(framework: 'react' | 'vue') {
  const react = framework === 'react';
  const namespace = react ? 'dads' : 'dads-vue';
  const dir = `packages/${framework}/src`;
  const files = new Set(readdirSync(resolve(repoRoot, dir)).sort());
  const file = (path: string, content: string) =>
    react
      ? { path, content, type: 'registry:file', target: `@ui/dads/${basename(path)}` }
      : { path: basename(path), content, type: 'registry:ui' };
  function item(
    name: string,
    description: string,
    payload: ReturnType<typeof file>[],
    deps: Iterable<string> = [],
    packages: Iterable<string> = [],
    theme?: { variables: Record<string, string>; css: ReturnType<typeof tailwindDirectives> },
  ) {
    const guide = guides.get(name);
    const result = {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name,
      type: guide ? 'registry:ui' : 'registry:lib',
      title: guide?.label ?? name,
      description,
      files: payload,
      registryDependencies: [...deps].sort().map((id) => `@${namespace}/${id}`),
      dependencies: [...packages].sort(),
      ...(theme && { cssVars: { theme: theme.variables }, css: theme.css }),
    };
    registryItemSchema.parse(result);
    return result;
  }
  const licenses = readdirSync(resolve(repoRoot, 'licenses'))
    .sort()
    .map((name) => file(`licenses/${name}`, read(`licenses/${name}`)));
  if (licenses.some(({ content }) => content.includes('*/')))
    throw Error('License text cannot be embedded in a CSS comment');
  const notices = react
    ? licenses
    : [
        file(
          'dads-notices.css',
          licenses.map(({ path, content }) => `/*! ${path}\n${content}*/\n`).join('\n'),
        ),
      ];
  const themePath = 'packages/styles/dads-theme.css';
  const themeSheet = read(themePath);
  const sheet = `@layer base {${variablesCss}}\n${themeSheet}`;
  const css = react ? sheet : `@import './dads-notices.css';\n${tailwindCss}\n${sheet}`;
  const items = [
    item(
      ariaDisabledItem,
      'Shared interpretation of the ARIA disabled attribute.',
      [file(ariaDisabledSource, read(ariaDisabledSource))],
      ['notices'],
    ),
    item(
      'dads-cn',
      'Installed class merger. Custom focus halos share the shadow group with shadow-none.',
      [file('packages/styles/src/dads-cn.ts', read('packages/styles/src/dads-cn.ts'))],
      [],
      [`cn@${manifest.dependencies.cn}`],
    ),
    item(
      stylePresetsItem,
      'Shared DADS hooks and utility presets.',
      [
        file(
          stylePresetsSource,
          read(stylePresetsSource).replaceAll("from '@dads-ui/styles/dads-cn'", "from './dads-cn'"),
        ),
      ],
      ['dads-theme', 'dads-cn'],
    ),
    item(
      'notices',
      'Third-party notices and permissions. Keep these with redistributed source.',
      notices,
    ),
    item(
      'dads-theme',
      'Locally editable DADS design tokens and Tailwind utilities.',
      [file(themePath, css)],
      ['notices'],
      [],
      react ? { variables: theme, css: tailwindDirectives(themeSheet) } : undefined,
    ),
  ];
  const groups = new Map<string, string[]>();
  for (const filename of files) {
    const id = stem(filename);
    const entries = groups.get(id);
    if (entries) entries.push(filename);
    else groups.set(id, [filename]);
  }
  for (const [id, entries] of groups) {
    const sources = new Set(entries.map((path) => `${dir}/${path}`));
    const links = new Set([react ? 'notices' : 'dads-theme']);
    const packages = new Set<string>();
    const payload = [];
    for (const path of sources) {
      let content = read(path);
      for (const { name, start, end } of sourceImports(path, content).reverse()) {
        const dependency = resolveImport(framework, dir, files, id, path, name);
        switch (dependency.kind) {
          case 'sibling':
            sources.add(dependency.path);
            break;
          case 'item':
            links.add(dependency.id);
            break;
          case 'packages':
            for (const pkg of dependency.dependencies) packages.add(pkg);
            break;
        }
        if ('specifier' in dependency && dependency.specifier)
          content = `${content.slice(0, start)}'${dependency.specifier}'${content.slice(end)}`;
      }
      payload.push(file(path, content));
    }
    if (links.has('dads-theme')) links.delete('notices');
    items.push(
      item(
        id,
        guides.get(id)?.behavior ?? `Shared ${id} support for the ${framework} adapter.`,
        payload,
        links,
        packages,
      ),
    );
  }
  items.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const index = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: namespace,
    homepage: 'http://127.0.0.1:4321',
    items: items.map(({ files, ...rest }) => ({
      ...rest,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  };
  registrySchema.parse(index);
  return { items, index };
}
