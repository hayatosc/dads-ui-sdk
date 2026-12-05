import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { parse as parseSfc } from '@vue/compiler-sfc';
import { parseSync } from 'vite';
import manifest from '../package.json' with { type: 'json' };
import catalog from '../packages/core/catalog.json' with { type: 'json' };
import {
  parseRegistryIndex,
  parseRegistryItem,
  type FileRole,
  type Framework,
  type RegistryIndex,
  type RegistryItem,
} from '../packages/cli/src/schema.ts';
import { tailwindCss, variablesCss } from './tokens.ts';

const repoRoot = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8');
const runtimePins = new Map(Object.entries(manifest.dependencies));
const testPins = new Map([...runtimePins, ...Object.entries(manifest.devDependencies)]);
const guides = new Map(catalog.components.map((component) => [component.id, component]));
const frameworkPackages = new Set(['react', 'react-dom', 'vue']);

export const registryName = 'dads';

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

/** Role of a file inside an item directory, from its name. */
export function fileRole(name: string): FileRole {
  if (/\.test\.tsx?$/.test(name)) return 'test';
  if (/\.fixture\.(?:tsx?|vue)$/.test(name)) return 'fixture';
  return 'source';
}

const ariaDisabledSource = 'packages/core/src/aria-disabled.ts';
const dadsCnSource = 'packages/styles/src/dads-cn.ts';
const stylePresetsSource = 'packages/styles/src/presets.styles.ts';
const testingSource = 'packages/testing/src/dads-testing.ts';

type Resolution =
  | { kind: 'local' }
  | { kind: 'copy'; path: string; specifier: string }
  | { kind: 'item'; id: string; specifier?: string }
  | { kind: 'package'; dependencies: readonly string[] };

function resolveImport(
  framework: Framework,
  itemDir: string,
  path: string,
  role: FileRole,
  name: string,
): Resolution {
  if (name === '@dads-ui/styles/theme.css')
    return { kind: 'item', id: 'dads-theme', specifier: '../dads-theme/dads-theme.css' };
  if (name === '@dads-ui/styles/dads-cn')
    return { kind: 'item', id: 'dads-cn', specifier: '../dads-cn' };
  if (name === '@dads-ui/testing') {
    if (role === 'source') throw Error(`${path}: only tests may import ${name}`);
    return { kind: 'item', id: 'dads-testing', specifier: '../dads-testing' };
  }
  if (
    name === '@dads-ui/core/aria-disabled' ||
    (path !== ariaDisabledSource &&
      dirname(path) === dirname(ariaDisabledSource) &&
      name === './aria-disabled')
  )
    return { kind: 'item', id: 'aria-disabled', specifier: '../aria-disabled' };
  if (
    path !== stylePresetsSource &&
    dirname(path) === dirname(stylePresetsSource) &&
    name === './presets.styles'
  )
    return { kind: 'item', id: 'style-presets', specifier: '../style-presets' };
  if (name.startsWith('@dads-ui/')) {
    const [, layer, key] = name.split('/');
    if (
      (layer !== 'styles' && layer !== 'core') ||
      !key ||
      !/^[a-z][a-z0-9.-]*$/.test(key) ||
      name !== `@dads-ui/${layer}/${key}`
    )
      throw Error(`${path}: unsupported workspace import ${name}`);
    const file = layer === 'styles' ? `${key}.styles` : key;
    return { kind: 'copy', path: `packages/${layer}/src/${file}.ts`, specifier: `./${file}` };
  }
  if (name === '.' && dirname(path) === itemDir) return { kind: 'local' };
  if (name.startsWith('./')) {
    const target = name.slice(2);
    if (dirname(path) !== itemDir) {
      if (target.includes('/')) throw Error(`${path}: nested import ${name}`);
      return { kind: 'copy', path: `${dirname(path)}/${target}.ts`, specifier: name };
    }
    const exists = [target, `${target}.ts`, `${target}.tsx`, `${target}.vue`].some((candidate) =>
      existsSync(resolve(repoRoot, itemDir, candidate)),
    );
    if (!exists) throw Error(`${path}: unresolved ${name}`);
    return { kind: 'local' };
  }
  if (name.startsWith('../')) {
    const id = name.slice(3);
    if (!/^[a-z][a-z0-9-]*$/.test(id))
      throw Error(`${path}: import ${name} must name an item directory, not its files`);
    if (!existsSync(resolve(repoRoot, `packages/${framework}/src/${id}/index.ts`)))
      throw Error(`${path}: unresolved item ${name}`);
    return { kind: 'item', id };
  }
  const pkg = name
    .split('/')
    .slice(0, name.startsWith('@') ? 2 : 1)
    .join('/');
  if (frameworkPackages.has(pkg)) return { kind: 'package', dependencies: [] };
  const version = (role === 'source' ? runtimePins : testPins).get(pkg);
  if (!version) throw Error(`${path}: unpinned dependency ${pkg}`);
  const dependencies = [`${pkg}@${version}`];
  if (pkg === `@ui-sdk/${framework}`)
    dependencies.push(`@ui-sdk/core@${manifest.dependencies['@ui-sdk/core']}`);
  return { kind: 'package', dependencies };
}

interface ItemSource {
  name: string;
  /** Directory whose own relative imports stay local. */
  dir: string;
  /** Repository path → installed file name. */
  files: Map<string, string>;
  /** Extra installed files with fixed content. */
  extra?: { path: string; content: string }[];
  links?: string[];
}

function buildItem(framework: Framework, source: ItemSource): RegistryItem {
  const links = new Set(source.links ?? []);
  const dependencies = new Set<string>();
  const devDependencies = new Set<string>();
  const queue = [...source.files];
  const copied = new Map(source.files);
  const files: RegistryItem['files'] = [];
  for (let index = 0; index < queue.length; index++) {
    const [path, installed] = queue[index]!;
    const role = fileRole(installed);
    let content = read(path);
    for (const { name, start, end } of sourceImports(path, content).reverse()) {
      const resolution = resolveImport(framework, source.dir, path, role, name);
      switch (resolution.kind) {
        case 'local':
          continue;
        case 'copy':
          if (!copied.has(resolution.path)) {
            if (!existsSync(resolve(repoRoot, resolution.path)))
              throw Error(`${path}: unresolved ${name}`);
            const target = basename(resolution.path);
            copied.set(resolution.path, target);
            queue.push([resolution.path, target]);
          }
          break;
        case 'item':
          if (resolution.id !== source.name) links.add(resolution.id);
          break;
        case 'package':
          for (const pkg of resolution.dependencies)
            (role === 'source' ? dependencies : devDependencies).add(pkg);
          continue;
      }
      if ('specifier' in resolution && resolution.specifier)
        content = `${content.slice(0, start)}'${resolution.specifier}'${content.slice(end)}`;
    }
    files.push({ path: installed, role, content });
  }
  for (const file of source.extra ?? []) files.push({ ...file, role: 'source' });
  files.sort((a, b) => a.path.localeCompare(b.path, 'en'));
  for (const pkg of dependencies) devDependencies.delete(pkg);
  if (links.has('dads-theme')) links.delete('notices');
  const guide = guides.get(source.name);
  return parseRegistryItem({
    name: source.name,
    framework,
    kind: guide ? 'component' : 'lib',
    title: guide?.label ?? source.name,
    description: guide?.behavior ?? `Shared ${source.name} support for the ${framework} adapter.`,
    registryDependencies: [...links].sort(),
    dependencies: [...dependencies].sort(),
    devDependencies: [...devDependencies].sort(),
    files,
  });
}

function sharedLib(name: string, path: string, links: string[]): ItemSource {
  const file = basename(path);
  return {
    name,
    // A shared module is copied out of its layer, so its relative imports are copied with it.
    dir: `${name}:copied`,
    files: new Map([[path, file]]),
    extra: [{ path: 'index.ts', content: `export * from './${file.replace(/\.ts$/, '')}';\n` }],
    links,
  };
}

export function buildRegistry(framework: Framework): {
  index: RegistryIndex;
  items: RegistryItem[];
} {
  const licenses = readdirSync(resolve(repoRoot, 'licenses')).sort();
  const licenseTexts = licenses.map((name) => ({ name, content: read(`licenses/${name}`) }));
  if (licenseTexts.some(({ content }) => content.includes('*/')))
    throw Error('License text cannot be embedded in a CSS comment');
  const notices = licenseTexts
    .map(({ name, content }) => `/*! licenses/${name}\n${content}*/\n`)
    .join('\n');
  const theme = `@import '../notices/dads-notices.css';\n${tailwindCss}\n@layer base {${variablesCss}}\n${read('packages/styles/dads-theme.css')}`;

  const items: RegistryItem[] = [
    parseRegistryItem({
      name: 'notices',
      framework,
      kind: 'lib',
      title: 'notices',
      description: 'Third-party notices and permissions. Keep these with redistributed source.',
      registryDependencies: [],
      dependencies: [],
      devDependencies: [],
      files: [
        ...licenseTexts.map(({ name, content }) => ({ path: name, role: 'source', content })),
        { path: 'dads-notices.css', role: 'source', content: notices },
      ],
    }),
    parseRegistryItem({
      name: 'dads-theme',
      framework,
      kind: 'lib',
      title: 'dads-theme',
      description: 'Locally editable DADS design tokens and Tailwind utilities.',
      registryDependencies: ['notices'],
      dependencies: [],
      devDependencies: [],
      files: [{ path: 'dads-theme.css', role: 'source', content: theme }],
    }),
    buildItem(framework, sharedLib('aria-disabled', ariaDisabledSource, ['notices'])),
    buildItem(framework, sharedLib('dads-cn', dadsCnSource, ['notices'])),
    buildItem(framework, sharedLib('style-presets', stylePresetsSource, ['dads-theme'])),
    buildItem(framework, sharedLib('dads-testing', testingSource, ['notices'])),
  ];

  const dir = `packages/${framework}/src`;
  for (const id of readdirSync(resolve(repoRoot, dir)).sort()) {
    const itemDir = `${dir}/${id}`;
    if (!statSync(resolve(repoRoot, itemDir)).isDirectory())
      throw Error(`${itemDir}: sources must live in an item directory`);
    if (!existsSync(resolve(repoRoot, itemDir, 'index.ts')))
      throw Error(`${itemDir}: missing index.ts`);
    const files = new Map<string, string>();
    for (const entry of readdirSync(resolve(repoRoot, itemDir), { withFileTypes: true })) {
      if (!entry.isFile())
        throw Error(`${itemDir}/${entry.name}: nested directories are not installable`);
      files.set(`${itemDir}/${entry.name}`, entry.name);
    }
    items.push(buildItem(framework, { name: id, dir: itemDir, files, links: ['dads-theme'] }));
  }

  items.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const index = parseRegistryIndex({
    name: registryName,
    framework,
    devDependencies: [
      '@vitest/browser-playwright',
      'playwright',
      'vitest',
      `vitest-browser-${framework}`,
    ]
      .map((name) => {
        const version = testPins.get(name);
        if (!version) throw Error(`unpinned test runner package ${name}`);
        return `${name}@${version}`;
      })
      .sort(),
    items: items.map(({ files, ...rest }) => ({
      ...rest,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  });
  return { index, items };
}

if (import.meta.main) {
  const { mkdirSync, writeFileSync } = await import('node:fs');
  const out = resolve(process.argv[2] ?? 'dist/r');
  for (const framework of ['react', 'vue'] as const) {
    const { index, items } = buildRegistry(framework);
    mkdirSync(resolve(out, framework), { recursive: true });
    writeFileSync(resolve(out, framework, 'registry.json'), JSON.stringify(index));
    for (const item of items)
      writeFileSync(resolve(out, framework, `${item.name}.json`), JSON.stringify(item));
  }
}
