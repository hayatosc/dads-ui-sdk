import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import type { ESTree } from 'vite';
import manifest from '../package.json' with { type: 'json' };
import catalog from '../packages/core/catalog.json' with { type: 'json' };
import lintConfig from '../packages/oxlint-config/package.json' with { type: 'json' };
import {
  parseRegistryIndex,
  parseRegistryItem,
  type FileRole,
  type Framework,
  type RegistryIndex,
  type RegistryItem,
} from '../packages/cli/src/schema.ts';
import {
  analyzeModule,
  closure,
  exportName,
  importStatements,
  scriptBlocks,
  topLevelBindings,
  type ImportBinding,
  type ModuleInfo,
} from './registry-bundle.ts';
import { tailwindCss, tokensCss } from './tokens.ts';

const repoRoot = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8');
const runtimePins = new Map(Object.entries(manifest.dependencies));
const testPins = new Map([
  ...runtimePins,
  ...Object.entries(manifest.devDependencies),
  [lintConfig.name, lintConfig.version],
]);
const guides = new Map(catalog.components.map((component) => [component.id, component]));
const frameworkPackages = new Set(['react', 'react-dom', 'vue']);

export const registryName = 'dads';

export function sourceImports(path: string, content: string) {
  return scriptBlocks(path, content).flatMap(({ offset, program }) =>
    program.body.flatMap((node) => {
      if (!('source' in node) || !node.source) return [];
      const { value, start, end } = node.source;
      return [{ name: value, start: offset + start, end: offset + end }];
    }),
  );
}

/** Role of a file inside an item directory, from its name. */
export function fileRole(name: string): FileRole {
  if (/\.test\.tsx?$/.test(name)) return 'test';
  if (/\.fixture\.(?:tsx?|vue)$/.test(name)) return 'fixture';
  return 'source';
}

const testingSource = 'packages/testing/src/dads-testing.ts';
/** Marks an import of a shared module until the module is bundled into the item. */
const sharedMarker = 'dads-shared:';

/**
 * Code that several components share in this repository but that each installed item gets its
 * own copy of, so editing one component never changes another.
 */
interface SharedModule {
  /** Module whose declarations are copied, or with `files`, the index whose files are copied. */
  path: string;
  /** Name of the module in an item when it is kept as its own file. */
  file: string;
  /** Copy whole files instead of declarations, for modules that contain SFCs. */
  files?: boolean;
  /** Paste the declarations into their only importer instead of keeping a separate file. */
  inline?: boolean;
}

function sharedModules(framework: Framework) {
  const lib = (id: string, file: string) => `packages/${framework}/src/${id}/${file}`;
  // Dependents come before their dependencies, so each module is bundled after all its importers.
  const modules: [string, SharedModule][] =
    framework === 'vue'
      ? [
          [
            'field-parts',
            { path: lib('field-parts', 'index.ts'), file: 'field-parts.ts', files: true },
          ],
          ['typed-attrs', { path: lib('typed-attrs', 'typed-attrs.ts'), file: 'typed-attrs.ts' }],
          [
            'details-state',
            { path: lib('details-state', 'details-state.ts'), file: 'details-state.ts' },
          ],
        ]
      : [['field-parts', { path: lib('field-parts', 'field-parts.tsx'), file: 'field-parts.tsx' }]];
  modules.push(
    [
      'style-presets',
      { path: 'packages/styles/src/presets.styles.ts', file: 'presets.styles.ts', inline: true },
    ],
    [
      'aria-disabled',
      { path: 'packages/core/src/aria-disabled.ts', file: 'aria-disabled.ts', inline: true },
    ],
    ['dads-cn', { path: 'packages/styles/src/dads-cn.ts', file: 'dads-cn.ts', inline: true }],
  );
  return new Map(modules);
}

type Resolution =
  | { kind: 'local' }
  | { kind: 'copy'; path: string; specifier: string }
  | { kind: 'item'; id: string; specifier?: string }
  | { kind: 'shared'; id: string }
  | { kind: 'package'; dependencies: readonly string[] };

function resolveImport(
  framework: Framework,
  shared: ReadonlyMap<string, SharedModule>,
  itemDir: string,
  path: string,
  role: FileRole,
  name: string,
): Resolution {
  const sharedId = (id: string): Resolution => {
    if (!shared.has(id)) throw Error(`${path}: unknown shared module ${id}`);
    return { kind: 'shared', id };
  };
  if (name.startsWith(sharedMarker)) return sharedId(name.slice(sharedMarker.length));
  if (name === '@dads-ui/styles/theme.css')
    return { kind: 'item', id: 'dads-theme', specifier: '../dads-theme/dads-theme.css' };
  if (name === '@dads-ui/styles/dads-cn') return sharedId('dads-cn');
  if (name === '@dads-ui/testing') {
    if (role === 'source') throw Error(`${path}: only tests may import ${name}`);
    return { kind: 'item', id: 'dads-testing', specifier: '../dads-testing' };
  }
  if (
    name === '@dads-ui/core/aria-disabled' ||
    (dirname(path) === 'packages/core/src' && name === './aria-disabled')
  )
    return sharedId('aria-disabled');
  if (dirname(path) === 'packages/styles/src' && name === './presets.styles')
    return sharedId('style-presets');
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
    const candidates = [target, `${target}.ts`, `${target}.tsx`, `${target}.vue`];
    if (dirname(path) !== itemDir) {
      if (target.includes('/')) throw Error(`${path}: nested import ${name}`);
      const file = candidates.find((candidate) =>
        existsSync(resolve(repoRoot, dirname(path), candidate)),
      );
      if (!file) throw Error(`${path}: unresolved ${name}`);
      return { kind: 'copy', path: `${dirname(path)}/${file}`, specifier: name };
    }
    if (!candidates.some((candidate) => existsSync(resolve(repoRoot, itemDir, candidate))))
      throw Error(`${path}: unresolved ${name}`);
    return { kind: 'local' };
  }
  if (name.startsWith('../')) {
    const id = name.slice(3);
    if (!/^[a-z][a-z0-9-]*$/.test(id))
      throw Error(`${path}: import ${name} must name an item directory, not its files`);
    if (shared.has(id)) return sharedId(id);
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

interface ItemFile {
  /** Repository path the content comes from. */
  origin: string;
  content: string;
  role: FileRole;
  /** Its imports still name repository modules. */
  pending: boolean;
}

/** How a file imports a shared module. */
interface SharedUse {
  names: Set<string>;
  /** Every export is used, through `*` or a re-export of everything. */
  all: boolean;
  /** Only named imports without renaming, which can be replaced by pasted declarations. */
  plain: boolean;
}

function sharedUse(path: string, content: string, marker: string): SharedUse {
  const use: SharedUse = { names: new Set(), all: false, plain: true };
  for (const { program } of scriptBlocks(path, content))
    for (const statement of program.body) {
      if (statement.type === 'ImportDeclaration' && statement.source.value === marker) {
        for (const specifier of statement.specifiers) {
          if (specifier.type !== 'ImportSpecifier') {
            use.all = true;
            use.plain = false;
            continue;
          }
          const imported = exportName(specifier.imported);
          use.names.add(imported);
          if (imported !== specifier.local.name) use.plain = false;
        }
      } else if (
        (statement.type === 'ExportNamedDeclaration' ||
          statement.type === 'ExportAllDeclaration') &&
        statement.source?.value === marker
      ) {
        use.plain = false;
        if (statement.type === 'ExportAllDeclaration') use.all = true;
        else
          for (const specifier of statement.specifiers) use.names.add(exportName(specifier.local));
      }
    }
  return use;
}

function exportedNames(program: ESTree.Program, path: string) {
  const names = new Set<string>();
  for (const statement of program.body) {
    if (statement.type === 'ExportAllDeclaration')
      throw Error(`${path}: nested export * cannot be bundled`);
    if (statement.type !== 'ExportNamedDeclaration') continue;
    for (const specifier of statement.specifiers) names.add(exportName(specifier.exported));
    if (statement.declaration)
      for (const name of topLevelBindings({ ...program, body: [statement.declaration] }))
        names.add(name);
  }
  return names;
}

interface Edit {
  start: number;
  end: number;
  text: string;
}

function applyEdits(content: string, edits: Edit[]) {
  // Later edits first; at one offset, removals before insertions so inserted text stays put.
  return [...edits]
    .sort((a, b) => b.start - a.start || b.end - a.end)
    .reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), content);
}

const moduleInfos = new Map<string, ModuleInfo>();
function moduleInfo(path: string) {
  let info = moduleInfos.get(path);
  if (!info) moduleInfos.set(path, (info = analyzeModule(path, read(path))));
  return info;
}

function buildItem(
  framework: Framework,
  shared: ReadonlyMap<string, SharedModule>,
  source: ItemSource,
): RegistryItem {
  const links = new Set(source.links ?? []);
  const dependencies = new Set<string>();
  const devDependencies = new Set<string>();
  const entries = new Map<string, ItemFile>();

  const add = (installed: string, origin: string, content: string, pending: boolean) => {
    const existing = entries.get(installed);
    if (existing) {
      if (existing.origin !== origin)
        throw Error(`${source.name}: ${origin} and ${existing.origin} both install ${installed}`);
      return;
    }
    entries.set(installed, { origin, content, role: fileRole(installed), pending });
  };

  const resolveSpecifier = (origin: string, role: FileRole, name: string): string => {
    const resolution = resolveImport(framework, shared, source.dir, origin, role, name);
    switch (resolution.kind) {
      case 'local':
        return name;
      case 'copy':
        if (!existsSync(resolve(repoRoot, resolution.path)))
          throw Error(`${origin}: unresolved ${name}`);
        add(basename(resolution.path), resolution.path, read(resolution.path), true);
        return resolution.specifier;
      case 'item':
        if (resolution.id !== source.name) links.add(resolution.id);
        return resolution.specifier ?? name;
      case 'shared':
        return `${sharedMarker}${resolution.id}`;
      case 'package':
        for (const pkg of resolution.dependencies)
          (role === 'source' ? dependencies : devDependencies).add(pkg);
        return name;
    }
  };

  const rewrite = (installed: string, entry: ItemFile, replace: (name: string) => string) => {
    entry.content = applyEdits(
      entry.content,
      sourceImports(installed, entry.content).flatMap(({ name, start, end }) => {
        const specifier = replace(name);
        return specifier === name ? [] : [{ start, end, text: `'${specifier}'` }];
      }),
    );
  };

  const settle = () => {
    // A Map iterator also visits entries added while it runs, so copies settle in the same pass.
    for (const [installed, entry] of entries) {
      if (!entry.pending) continue;
      rewrite(installed, entry, (name) => resolveSpecifier(entry.origin, entry.role, name));
      entry.pending = false;
    }
  };

  /** Pastes the declarations a sole importer needs into it; false when names would clash. */
  const inline = (
    installed: string,
    entry: ItemFile,
    info: ModuleInfo,
    marker: string,
    use: SharedUse,
  ) => {
    const kept = closure(info, use.names);
    if (info.sideEffects.length) return false;
    const blocks = scriptBlocks(installed, entry.content);
    const taken = new Set(blocks.flatMap(({ program }) => [...topLevelBindings(program)]));
    for (const name of use.names) taken.delete(name);
    const imported = new Map<string, { source: string; imported: string }>();
    for (const { program } of blocks)
      for (const statement of program.body)
        if (statement.type === 'ImportDeclaration')
          for (const specifier of statement.specifiers)
            imported.set(specifier.local.name, {
              source: statement.source.value,
              imported:
                specifier.type === 'ImportSpecifier'
                  ? exportName(specifier.imported)
                  : specifier.type === 'ImportDefaultSpecifier'
                    ? 'default'
                    : '*',
            });
    const needed: [string, ImportBinding][] = [];
    for (const [local, binding] of kept.imports) {
      const resolved = {
        ...binding,
        source: resolveSpecifier(info.path, 'source', binding.source),
      };
      const existing = imported.get(local);
      if (existing?.source === resolved.source && existing.imported === resolved.imported) continue;
      if (taken.has(local)) return false;
      needed.push([local, resolved]);
    }
    for (const declaration of kept.declarations)
      if (declaration.names.some((name) => taken.has(name))) return false;

    const block = blocks.find(({ program }) =>
      program.body.some(
        (node) => node.type === 'ImportDeclaration' && node.source.value === marker,
      ),
    );
    if (!block) return false;
    const imports = block.program.body.filter((node) => node.type === 'ImportDeclaration');
    const remaining = imports.filter((node) => node.source.value !== marker);
    const edits: Edit[] = [];
    for (const { offset, program } of blocks)
      for (const node of program.body)
        if (node.type === 'ImportDeclaration' && node.source.value === marker) {
          const end = offset + node.end;
          edits.push({
            start: offset + node.start,
            end: entry.content[end] === '\n' ? end + 1 : end,
            text: '',
          });
        }
    const added: [string, ImportBinding][] = [];
    for (const [local, binding] of needed) {
      const target = remaining.find(
        (node) =>
          node.source.value === binding.source &&
          (node.importKind !== 'type' || binding.type) &&
          node.specifiers.length > 0 &&
          node.specifiers.every((specifier) => specifier.type === 'ImportSpecifier'),
      );
      const last = target?.specifiers.at(-1);
      if (!target || !last || binding.imported === 'default' || binding.imported === '*') {
        added.push([local, binding]);
        continue;
      }
      const name = binding.imported === local ? local : `${binding.imported} as ${local}`;
      const type = binding.type && target.importKind !== 'type' ? 'type ' : '';
      edits.push({
        start: block.offset + last.end,
        end: block.offset + last.end,
        text: `, ${type}${name}`,
      });
    }
    const pasted = [
      ...importStatements(added),
      ...(added.length ? [''] : []),
      kept.declarations.map(({ local }) => local).join('\n\n'),
    ].join('\n');
    const anchor = remaining.at(-1);
    const first = imports.find((node) => node.source.value === marker);
    if (anchor) {
      const at = block.offset + anchor.end;
      edits.push({ start: at, end: at, text: `\n${added.length ? '' : '\n'}${pasted}` });
    } else if (first) {
      const at = block.offset + first.start;
      edits.push({ start: at, end: at, text: `${pasted}\n` });
    }
    entry.content = applyEdits(entry.content, edits);
    return true;
  };

  const bundleDeclarations = (
    id: string,
    module: SharedModule,
    consumers: [string, ItemFile][],
  ) => {
    const marker = `${sharedMarker}${id}`;
    const info = moduleInfo(module.path);
    const uses = consumers.map(([installed, entry]) => sharedUse(installed, entry.content, marker));
    const [only] = consumers;
    const [onlyUse] = uses;
    if (module.inline && only && onlyUse && consumers.length === 1 && onlyUse.plain)
      if (inline(only[0], only[1], info, marker, onlyUse)) return;
    const requested = uses.some((use) => use.all)
      ? new Set(info.exports.keys())
      : new Set(uses.flatMap((use) => [...use.names]));
    const kept = closure(info, requested);
    const imports = [...kept.imports].map(([local, binding]): [string, ImportBinding] => [
      local,
      { ...binding, source: resolveSpecifier(module.path, 'source', binding.source) },
    ]);
    const sideEffects = info.sideEffects.map((name) =>
      resolveSpecifier(module.path, 'source', name),
    );
    const reexports = [...requested]
      .filter((name) => !info.declaredExports.has(name))
      .map((name) => {
        const local = info.exports.get(name) ?? name;
        return local === name ? name : `${local} as ${name}`;
      });
    const content = [
      ...info.directives,
      importStatements(imports, sideEffects).join('\n'),
      ...kept.declarations.map(({ text }) => text),
      reexports.length ? `export { ${reexports.join(', ')} };` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    add(module.file, module.path, `${content}\n`, false);
    const specifier = `./${module.file.replace(/\.tsx?$/, '')}`;
    for (const [installed, entry] of consumers)
      rewrite(installed, entry, (name) => (name === marker ? specifier : name));
  };

  const bundleFiles = (id: string, module: SharedModule, consumers: [string, ItemFile][]) => {
    const marker = `${sharedMarker}${id}`;
    const uses = consumers.map(([installed, entry]) => sharedUse(installed, entry.content, marker));
    const all = uses.some((use) => use.all);
    const requested = new Set(uses.flatMap((use) => [...use.names]));
    const index = read(module.path);
    const [block] = scriptBlocks(module.path, index);
    const kept = (block?.program.body ?? []).filter((statement) => {
      if (statement.type === 'ExportNamedDeclaration' && statement.source)
        return (
          all ||
          statement.specifiers.some((specifier) => requested.has(exportName(specifier.exported)))
        );
      if (statement.type === 'ExportAllDeclaration') {
        const target = `${dirname(module.path)}/${statement.source.value.slice(2)}.ts`;
        const [targetBlock] = scriptBlocks(target, read(target));
        if (!targetBlock) return false;
        const names = exportedNames(targetBlock.program, target);
        return all || [...names].some((name) => requested.has(name));
      }
      throw Error(`${module.path}: an index to copy may only re-export`);
    });
    add(
      module.file,
      module.path,
      `${kept.map((node) => index.slice(node.start, node.end)).join('\n')}\n`,
      true,
    );
    const specifier = `./${module.file.replace(/\.ts$/, '')}`;
    for (const [installed, entry] of consumers)
      rewrite(installed, entry, (name) => (name === marker ? specifier : name));
  };

  for (const [path, installed] of source.files) add(installed, path, read(path), true);
  for (const file of source.extra ?? [])
    add(file.path, `${source.name}/${file.path}`, file.content, false);
  for (const [id, module] of shared) {
    settle();
    const marker = `${sharedMarker}${id}`;
    const consumers = [...entries].filter(([installed, entry]) =>
      sourceImports(installed, entry.content).some(({ name }) => name === marker),
    );
    if (!consumers.length) continue;
    (module.files ? bundleFiles : bundleDeclarations)(id, module, consumers);
  }
  settle();

  const files: RegistryItem['files'] = [...entries].map(([path, { role, content }]) => {
    if (content.includes(sharedMarker))
      throw Error(`${source.name}/${path}: unbundled shared import`);
    return { path, role, content };
  });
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
  const tokensVersion = manifest.dependencies['@digital-go-jp/design-tokens'];
  const pluginVersion = manifest.devDependencies['@digital-go-jp/tailwind-theme-plugin'];
  const themeFiles = [
    {
      path: 'dads-theme.css',
      content: `@import '../notices/dads-notices.css';\n@import './tokens.css' layer(base);\n@import './tailwind.css';\n\n${read('packages/styles/dads-theme.css')}`,
    },
    {
      path: 'tokens.css',
      content: `/* DADS design tokens from @digital-go-jp/design-tokens ${tokensVersion} (MIT). Edit them to restyle every component. */\n${tokensCss}`,
    },
    {
      path: 'tailwind.css',
      content: `/* The @digital-go-jp/tailwind-theme-plugin ${pluginVersion} v4 theme and text styles (MIT), such as bg-key-900 and text-std-16N-170, bound to tokens.css. */\n${tailwindCss}`,
    },
  ].map((file) => ({ ...file, role: 'source' as const }));

  const shared = sharedModules(framework);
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
      files: themeFiles,
    }),
    buildItem(framework, shared, sharedLib('dads-testing', testingSource, ['notices'])),
  ];

  const dir = `packages/${framework}/src`;
  for (const id of readdirSync(resolve(repoRoot, dir)).sort()) {
    if (shared.has(id)) continue;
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
    items.push(
      buildItem(framework, shared, { name: id, dir: itemDir, files, links: ['dads-theme'] }),
    );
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
      lintConfig.name,
      'oxlint',
    ]
      .map((name) => {
        const version = testPins.get(name);
        if (!version) throw Error(`unpinned test or lint package ${name}`);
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
  const { mkdirSync, readdirSync, rmSync, writeFileSync } = await import('node:fs');
  const out = resolve(process.argv[2] ?? 'dist/r');
  for (const framework of ['react', 'vue'] as const) {
    const { index, items } = buildRegistry(framework);
    const dir = resolve(out, framework);
    mkdirSync(dir, { recursive: true });
    const written = new Set(['registry.json', ...items.map((item) => `${item.name}.json`)]);
    writeFileSync(resolve(dir, 'registry.json'), JSON.stringify(index));
    for (const item of items)
      writeFileSync(resolve(dir, `${item.name}.json`), JSON.stringify(item));
    // A removed or renamed item would otherwise stay downloadable. Only JSON is ours to remove.
    for (const file of readdirSync(dir))
      if (file.endsWith('.json') && !written.has(file)) rmSync(resolve(dir, file));
  }
}
