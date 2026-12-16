import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, posix } from 'node:path';
import { test } from 'node:test';
import { transform } from 'lightningcss';
import { compile } from 'tailwindcss';
import manifest from '../../package.json';
import catalog from '../../packages/core/catalog.json';
import corePackage from '../../packages/core/package.json';
import sources from '../../packages/core/sources.json';
import { isAriaDisabled } from '../../packages/core/src/aria-disabled';
import { notificationSeverityLabels } from '../../packages/core/src/notification-banner.model';
import {
  formatPageNumber,
  pageNavigationLabels,
} from '../../packages/core/src/page-navigation.model';
import reactPackage from '../../packages/react/package.json';
import stylesPackage from '../../packages/styles/package.json';
import type { bannerClasses } from '../../packages/styles/src/notification-banner.styles';
import vuePackage from '../../packages/vue/package.json';
import { buildRegistry, sourceImports } from '../../scripts/registry';
import { scriptBlocks } from '../../scripts/registry-bundle';
import {
  designTokens,
  pluginTextStyles,
  pluginTheme,
  tailwindCss,
  textStyles,
  theme,
  tokensCss,
} from '../../scripts/tokens';
import { parse as parseSfc } from '@vue/compiler-sfc';

/** Top-level blocks of a stylesheet, without comments. */
function cssBlocks(stylesheet: string) {
  const css = stylesheet.replaceAll(/\/\*[\s\S]*?\*\//gu, '');
  const blocks: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < css.length; index++) {
    if (css[index] === '{') depth++;
    if (css[index] === '}' && --depth === 0) {
      blocks.push(css.slice(start, index + 1).trim());
      start = index + 1;
    }
  }
  return blocks;
}

await test('installed DADS utilities and variants coexist with consumer definitions', async () => {
  const consumer = `
    @utility content-empty { content: "Consumer"; }
    @custom-variant enabled-hover (&.my-state);
    @tailwind utilities;
  `;
  const candidates = ['content-empty', 'enabled-hover:underline'];
  const baseline = (await compile(consumer)).build(candidates);
  const consumerRules = cssBlocks(baseline);
  assert.equal(consumerRules.length, 2);
  for (const framework of ['react', 'vue'] as const) {
    const theme = buildRegistry(framework).items.find((item) => item.name === 'dads-theme');
    assert.ok(theme);
    const file = (path: string) => theme.files.find((entry) => entry.path === path)?.content;
    assert.deepEqual(
      [...(file('dads-theme.css') ?? '').matchAll(/^@import (.+);$/gmu)].map(([, rule]) => rule),
      ["'../notices/dads-notices.css'", "'./tokens.css' layer(base)", "'./tailwind.css'"],
    );
    const sheet = `@import './dads-theme.css';\n${consumer}`;
    const loadStylesheet = async (id: string, base: string) => {
      const content = id === '../notices/dads-notices.css' ? '' : file(posix.basename(id));
      assert.ok(content !== undefined, id);
      return { path: id, base, content };
    };
    const built = (await compile(sheet, { base: '/', loadStylesheet })).build([
      ...candidates,
      'dads-component-defaults',
      'dads-content-empty',
      'dads-enabled-hover:underline',
      'dads-tab-idle-hover:underline',
      'dads-forced-disabled-control:border-[GrayText]',
    ]);
    const rules = cssBlocks(built);
    for (const previous of consumerRules) assert.ok(rules.includes(previous), previous);
    assert.match(built, /\.dads-component-defaults\s*\{\s*--spacing: var\(--dads-space\);/u);
    assert.doesNotMatch(built, /\[class[*^]=['"] ?dads-/u);
    assert.match(built, /\.dads-content-empty\s*\{\s*content: '';/u);
    assert.match(built, /\.dads-enabled-hover\\:underline/u);
    assert.match(built, /\.dads-tab-idle-hover\\:underline/u);
    assert.match(built, /\.dads-forced-disabled-control\\:border-/u);
  }
});

await test('installed components keep the DADS type, radii and elevation under an app theme that redefines Tailwind defaults', async () => {
  // shadcn-style apps inline their own scales, which a scoped variable override cannot reach.
  const consumer = `
    @theme inline {
      --radius-sm: 13.37px;
      --radius-md: 13.37px;
      --radius-lg: 13.37px;
      --radius-xl: 13.37px;
      --radius-2xl: 13.37px;
      --shadow-sm: 0 0 13.37px red;
      --shadow-md: 0 0 13.37px red;
      --text-sm: 13.37px;
      --text-base: 13.37px;
      --text-lg: 13.37px;
      --text-xl: 13.37px;
      --font-weight-normal: 133;
      --font-weight-bold: 1337;
      --leading-none: 13.37;
      --leading-normal: 13.37;
      --tracking-normal: 13.37em;
    }
    @tailwind utilities;
  `;
  for (const framework of ['react', 'vue'] as const) {
    const { items } = buildRegistry(framework);
    const theme = items.find((item) => item.name === 'dads-theme');
    assert.ok(theme);
    const file = (path: string) => theme.files.find((entry) => entry.path === path)?.content ?? '';
    const loadStylesheet = async (id: string, base: string) => ({
      path: id,
      base,
      content: id === '../notices/dads-notices.css' ? '' : file(posix.basename(id)),
    });
    const candidates = items.flatMap((item) =>
      item.files
        .filter((entry) => entry.path.endsWith('.styles.ts'))
        .flatMap((entry) => entry.content.split(/[\s'"`]+/u)),
    );
    const built = (
      await compile(`@import './dads-theme.css';\n${consumer}`, { base: '/', loadStylesheet })
    ).build(candidates);
    assert.match(built, /\.rounded-8 \{\s*border-radius: var\(--border-radius-8\);/u);
    assert.match(built, /\.shadow-1 \{\s*--tw-shadow: var\(--elevation-1\);/u);
    assert.match(built, /\.text-std-16N-170 \{\s*font-size: var\(--font-size-16\);/u);
    assert.match(built, /\.font-700 \{\s*--tw-font-weight: var\(--font-weight-700\);/u);
    assert.doesNotMatch(built, /13\.?37/u);
  }
});

const text = (path: string) => readFileSync(path, 'utf8');
const officialTokens = createRequire(import.meta.url).resolve(
  '@digital-go-jp/design-tokens/dist/tokens.css',
);
const ids = catalog.components.map((c) => c.id).sort();
const react = buildRegistry('react');
const vue = buildRegistry('vue');
const cnPin = `cn@${manifest.dependencies.cn}`;
/** Code that components share in this repository and every item gets its own copy of. */
const sharedIds = [
  'aria-disabled',
  'dads-cn',
  'details-state',
  'field-parts',
  'style-presets',
  'typed-attrs',
];
const fileOf = (item: { files: readonly { path: string; content: string }[] }, path: string) =>
  item.files.find((file) => file.path === path)?.content;

/** Installed content keeps every statement and the template of its source, except imports. */
function assertKeepsSource(installed: string | undefined, path: string) {
  assert.ok(installed, path);
  const source = text(path);
  for (const { offset, program } of scriptBlocks(path, source))
    for (const statement of program.body)
      if (statement.type !== 'ImportDeclaration') {
        const code = source.slice(offset + statement.start, offset + statement.end);
        assert.ok(installed.includes(code), `${path}: ${code.slice(0, 80)}`);
      }
  if (path.endsWith('.vue')) {
    const template = parseSfc(source).descriptor.template?.content;
    assert.ok(template && installed.includes(template), `${path}: template`);
  }
  assert.doesNotMatch(installed, /['"]@dads-ui\//, path);
}

/** Files an item gets from code that several components share in this repository. */
const bundledFile =
  /^(?:dads-cn|presets\.styles|icons\.styles|aria-disabled|typed-attrs|details-state)\.ts$|^field-parts(?:\.[a-z-]+)?\.tsx?$|^FieldParts\w*\.vue$/;
const ownFiles = (item: { files: readonly { path: string }[] }) =>
  item.files
    .map(({ path }) => path)
    .filter((path) => !bundledFile.test(path))
    .sort();

await test('each supported DADS entry has an installable React component, example and browser test', () => {
  assert.equal(catalog.version, '2.18.3');
  assert.equal(new Set(ids).size, 47);
  assert.deepEqual(Object.keys(sources.examples).sort(), ids);
  assert.deepEqual(
    react.items.filter((i) => i.kind === 'component').map((i) => i.name),
    ids,
  );
  for (const { id, behavior, verify } of catalog.components) {
    assert.ok(behavior.length > 20 && verify.length > 1, id);
    assert.ok(text(`apps/docs/src/examples/react/${id}.tsx`).includes(`@dads-ui/react/${id}`));
    assert.ok(
      existsSync(`tests/browser/${id}.spec.ts`) || existsSync(`tests/components/${id}.test.tsx`),
      id,
    );
  }
});

await test('Vue UI registry entries match the explicit exports and catalogue examples', () => {
  const exportedIds = Object.entries(vuePackage.exports)
    .map(([key, path]) => {
      const id = key.slice(2);
      assert.equal(key, `./${id}`);
      assert.equal(path, `./src/${id}/index.ts`);
      assert.ok(ids.includes(id), id);
      assert.ok(existsSync(`packages/vue/${path}`), path);
      return id;
    })
    .sort();
  assert.deepEqual(exportedIds, ids);
  const formIds = ['button', 'combobox'];
  const form = sourceImports(
    'apps/docs/src/examples/vue/Catalogue.vue',
    text('apps/docs/src/examples/vue/Catalogue.vue'),
  );
  for (const id of formIds)
    assert.ok(
      form.some((dep) => dep.name === `@dads-ui/vue/${id}`),
      id,
    );
  const examples = readdirSync('apps/docs/src/examples/vue')
    .filter((name) => name.endsWith('.vue') && name !== 'Catalogue.vue')
    .map((name) => {
      const id = basename(name, '.vue');
      const path = `apps/docs/src/examples/vue/${name}`;
      assert.ok(
        sourceImports(path, text(path)).some((dep) => dep.name === `@dads-ui/vue/${id}`),
        id,
      );
      return id;
    });
  assert.deepEqual(exportedIds, [...new Set([...formIds, ...examples])].sort());
  assert.deepEqual(
    vue.items.filter((i) => i.kind === 'component').map((i) => i.name),
    exportedIds,
  );
});

await test('rewrites only static module specifiers, including type-only imports and re-exports, at their original offsets', () => {
  const tsx = `/* 茶🍵 */ import type { T } from 'types'; export { a, b } from "exports"; export {} from 'side-effect'; export * from 'star'; const el = <i>import 'text'</i>; void import('lazy');`;
  const sfc = `<script setup lang="ts">/* 🍵 */ import 'first';</script>\n<template>import 'not-code'</template>\n<script lang="ts">export type { T } from 'second';</script>`;
  for (const [path, source, names] of [
    ['sample.tsx', tsx, ['types', 'exports', 'side-effect', 'star']],
    ['sample.vue', sfc, ['first', 'second']],
  ] as const) {
    const imports = sourceImports(path, source);
    assert.deepEqual(
      imports.map((dep) => dep.name),
      [...names],
    );
    for (const { name, start, end } of imports)
      assert.equal(source.slice(start + 1, end - 1), name);
  }
  assert.throws(() => sourceImports('broken.ts', 'import {'), /broken\.ts/);
});

await test('workspace source and installed source use the same third-party dependency pins', () => {
  const pins = new Map(Object.entries(manifest.dependencies));
  for (const pkg of [corePackage, reactPackage, stylesPackage, vuePackage]) {
    for (const [name, version] of Object.entries(pkg.dependencies)) {
      if (name.startsWith('@dads-ui/')) continue;
      assert.ok(pins.has(name), `${pkg.name}: missing root pin for ${name}`);
      assert.equal(version, pins.get(name), `${pkg.name}: ${name}`);
    }
  }
  const installedPins = new Set([...pins].map(([name, version]) => `${name}@${version}`));
  for (const { index, items } of [react, vue])
    for (const { name, dependencies } of items)
      for (const dependency of dependencies)
        assert.ok(installedPins.has(dependency), `${index.framework}/${name}: ${dependency}`);
});

await test('notification labels cover all recipe severities', () => {
  type StyledSeverity = Parameters<typeof bannerClasses>[0];
  const labels: Record<StyledSeverity, string> = notificationSeverityLabels;
  assert.deepEqual(labels, {
    success: '成功',
    error: 'エラー',
    warning: '警告',
    'info-1': 'インフォメーション',
    'info-2': 'インフォメーション',
  });
});

await test('page navigation retains Japanese defaults and grouping', () => {
  assert.deepEqual(pageNavigationLabels, { previous: '前のページ', next: '次のページ' });
  assert.equal(formatPageNumber(12345), '12,345');
});

await test('both registries install complete, acyclic graphs with the theme and verbatim licenses', () => {
  for (const { items } of [react, vue]) {
    const named = new Map(items.map((i) => [i.name, i]));
    const destinations = new Set<string>();
    const visit = (name: string, path: string[] = []) => {
      const item = named.get(name);
      assert.ok(item && !path.includes(name), [...path, name].join(' → '));
      for (const ref of item.registryDependencies) visit(ref, [...path, name]);
    };
    for (const [name, item] of named) {
      visit(name);
      for (const file of item.files) {
        const dest = `${name}/${file.path}`;
        assert.ok(!destinations.has(dest), dest);
        destinations.add(dest);
        assert.doesNotMatch(file.content, /(?:from\s+|import\s+|@import\s+)['"]@dads-ui\//);
      }
      assert.doesNotMatch(item.dependencies.join(), /workspace:|@dads-ui\//);
    }
    assert.deepEqual(named.get('button')?.dependencies, [cnPin]);
    assert.deepEqual(named.get('button')?.registryDependencies, ['dads-testing', 'dads-theme']);
    assert.deepEqual(named.get('dads-theme')?.registryDependencies, ['notices']);
    const legal = named
      .get('notices')
      ?.files.map((f) => f.content)
      .join('\n');
    for (const name of readdirSync('licenses'))
      assert.ok(legal?.includes(text(`licenses/${name}`)), name);
  }
  for (const { items } of [react, vue]) {
    const theme =
      items
        .find((item) => item.name === 'dads-theme')
        ?.files.map(({ content }) => content)
        .join('\n') ?? '';
    const bindings = items
      .find((item) => item.name === 'dads-theme')
      ?.files.find(({ path }) => path === 'tailwind.css')?.content;
    const inline = /@theme inline \{([^}]*)\}/u.exec(bindings ?? '')?.[1] ?? '';
    assert.match(inline, /--color-blue-900: var\(--color-primitive-blue-900\);/u);
    assert.match(
      bindings ?? '',
      /@theme inline reference \{[^}]*--color-key-900: var\(--color-key-900\);/u,
    );
    assert.doesNotMatch(inline, /catalogue|\*/u);
    assert.match(theme, /@custom-variant dads-tab-idle-hover \{/u);
    assert.match(theme, /@custom-variant dads-forced-disabled-control \{/u);
    assert.match(theme, /@utility dads-content-empty \{/u);
  }
  assert.deepEqual(
    react.items.find((item) => item.name === 'dads-theme'),
    { ...vue.items.find((item) => item.name === 'dads-theme'), framework: 'react' },
  );
  const toc = vue.items.find((i) => i.name === 'toc');
  assert.deepEqual(toc?.registryDependencies, ['dads-theme', 'list']);
  assert.ok(toc);
  assert.deepEqual(ownFiles(toc), ['Toc.vue', 'TocList.vue', 'index.ts', 'toc.styles.ts']);
});

function assertInstalledSourceGraph({ index, items }: ReturnType<typeof buildRegistry>) {
  const named = new Map(items.map((item) => [item.name, item]));
  const reachable = (name: string, visited = new Set<string>()) => {
    if (visited.has(name)) return visited;
    visited.add(name);
    const item = named.get(name);
    assert.ok(item, name);
    for (const dependency of item.registryDependencies) reachable(dependency, visited);
    return visited;
  };
  const edges = new Map<string, string[]>();
  for (const [name, item] of named) {
    const available = new Set<string>();
    for (const entry of reachable(name))
      for (const file of named.get(entry)?.files ?? []) available.add(`${entry}/${file.path}`);
    for (const { path, content } of item.files) {
      const installed = `${name}/${path}`;
      const css = path.endsWith('.css');
      const local = css
        ? (
            transform({ filename: path, code: Buffer.from(content), analyzeDependencies: true })
              .dependencies ?? []
          ).flatMap((dep) =>
            dep.type === 'import' && !/^(?:[a-z][\w+.-]*:|\/|#)/i.test(dep.url) ? [dep.url] : [],
          )
        : /\.(?:tsx?|vue)$/.test(path)
          ? sourceImports(path, content).flatMap(({ name }) =>
              name === '.' ? ['./index'] : /^\.\.?\//.test(name) ? [name] : [],
            )
          : [];
      const dependencies: string[] = [];
      for (const specifier of local) {
        const target = posix.normalize(posix.join(name, specifier));
        const candidates = css
          ? [target]
          : [target, `${target}.ts`, `${target}.tsx`, `${target}.vue`, `${target}/index.ts`];
        const resolved = candidates.find((candidate) => available.has(candidate));
        assert.ok(resolved, `${index.framework}: ${installed} -> ${specifier}`);
        dependencies.push(resolved);
      }
      edges.set(installed, dependencies);
    }
  }
  const checked = new Set<string>();
  const visit = (file: string, active: string[]) => {
    assert.ok(!active.includes(file), `${index.framework}: ${[...active, file].join(' -> ')}`);
    if (checked.has(file)) return;
    for (const dependency of edges.get(file) ?? []) visit(dependency, [...active, file]);
    checked.add(file);
  };
  for (const file of edges.keys()) visit(file, []);
}

await test('adapters and models do not interpret ARIA disabled literals locally', () => {
  const aria = String.raw`(?:ariaDisabled|['"]aria-disabled['"]\s*\])`;
  const literal = String.raw`(?:true|false|['"](?:true|false)['"])`;
  const comparison = String.raw`[!=]==?`;
  const localCheck = new RegExp(
    `${aria}\\s*${comparison}\\s*${literal}|${literal}\\s*${comparison}\\s*[^\\n;]*?${aria}`,
  );
  for (const layer of ['core', 'react', 'vue']) {
    const dir = `packages/${layer}/src`;
    for (const filename of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      const path = `${dir}/${filename}`;
      if (!/\.(?:tsx?|vue)$/.test(path)) continue;
      assert.doesNotMatch(text(path), localCheck, `${path}: use isAriaDisabled`);
    }
  }
});

await test('every item that applies the ARIA disabled rule carries its own copy of it', () => {
  for (const value of [true, 'true']) assert.equal(isAriaDisabled(value), true);
  for (const value of [false, 'false', undefined, null, '', 'TRUE', 1])
    assert.equal(isAriaDisabled(value), false);

  const rule = text('packages/core/src/aria-disabled.ts')
    .replace(/^export /, '')
    .trim();
  for (const { index, items } of [react, vue]) {
    const affected = items.filter(({ files }) =>
      files.some(({ content }) => content.includes('isAriaDisabled(')),
    );
    assert.deepEqual(
      affected.map(({ name }) => name),
      [
        'button',
        'checkbox',
        'chip-tag',
        'date-picker',
        'hamburger-menu-button',
        'input-text',
        ...(index.framework === 'vue' ? ['menu-list-box'] : []),
        'radio',
        'select',
        'textarea',
      ],
    );
    for (const item of affected)
      assert.ok(
        item.files.some(({ content }) => content.includes(rule)),
        `${index.framework}/${item.name}`,
      );
  }
});

await test('static imports in installed source resolve without file-level cycles', () => {
  for (const registry of [react, vue]) assertInstalledSourceGraph(registry);
});

await test('installed CSS dependencies include URL imports and detect missing files and cycles', () => {
  const withThemeImport = (specifier: string) => ({
    ...vue,
    items: vue.items.map((item) => ({
      ...item,
      files: item.files.map((file) =>
        file.path === 'dads-theme.css'
          ? { ...file, content: `@import url(${specifier}) layer(base); ${file.content}` }
          : file,
      ),
    })),
  });
  assert.throws(
    () => assertInstalledSourceGraph(withThemeImport('"./missing.css"')),
    /dads-theme\.css -> \.\/missing\.css/,
  );
  assert.throws(
    () => assertInstalledSourceGraph(withThemeImport('./dads-theme.css')),
    /dads-theme\.css -> dads-theme\/dads-theme\.css/,
  );
});

await test('InputText gets its own copy of the field parts it uses in both registries', () => {
  for (const { index, items } of [react, vue]) {
    const input = items.find(({ name }) => name === 'input-text');
    assert.ok(input);
    assert.equal(input.kind, 'component');
    assert.deepEqual(input.registryDependencies, ['dads-theme']);
    assert.deepEqual(input.dependencies, [cnPin]);
    assert.ok(
      input.files.some(
        ({ path }) => path === (index.framework === 'react' ? 'field-parts.tsx' : 'FieldParts.vue'),
      ),
    );
    assert.equal(
      fileOf(input, 'field-parts.text-model.ts'),
      index.framework === 'vue'
        ? text('packages/vue/src/field-parts/field-parts.text-model.ts')
        : undefined,
    );
  }
});

await test('only Vue Checkbox ships Vue equality and uses the shared form reset helper', () => {
  const dependedOnVueShared = [...react.items, ...vue.items].filter(({ dependencies }) =>
    dependencies.some((dependency) => dependency.startsWith('@vue/shared@')),
  );
  const checkbox = vue.items.find(({ name }) => name === 'checkbox');
  assert.ok(checkbox);
  assert.deepEqual(dependedOnVueShared, [checkbox]);
  assert.deepEqual(checkbox.dependencies, [`@vue/shared@${manifest.dependencies.vue}`, cnPin]);
  assert.equal(vuePackage.dependencies['@vue/shared'], manifest.dependencies.vue);
  assert.deepEqual(checkbox.registryDependencies, ['dads-theme']);
  assert.equal(
    fileOf(checkbox, 'field-parts.reset.ts'),
    text('packages/vue/src/field-parts/field-parts.reset.ts'),
  );
});

await test('Vue Select installs its native adapter with private field chevron and reset helpers', () => {
  const select = vue.items.find(({ name }) => name === 'select');
  const input = vue.items.find(({ name }) => name === 'input-text');
  const search = vue.items.find(({ name }) => name === 'search-box');
  assert.ok(select && input && search);
  assert.deepEqual(ownFiles(select), ['Select.vue', 'index.ts', 'select.styles.ts']);
  assert.deepEqual(select.registryDependencies, ['dads-theme']);
  assert.deepEqual(select.dependencies, [cnPin]);
  assert.ok(select.files.some(({ path }) => path === 'FieldPartsChevron.vue'));
  assert.equal(
    fileOf(select, 'field-parts.reset.ts'),
    text('packages/vue/src/field-parts/field-parts.reset.ts'),
  );
  assert.equal(
    fileOf(input, 'field-parts.text-model.ts'),
    text('packages/vue/src/field-parts/field-parts.text-model.ts'),
  );
  for (const [item, adapterPath, helper] of [
    [select, 'Select.vue', './field-parts.reset'],
    [input, 'InputText.vue', './field-parts.text-model'],
    [search, 'SearchBox.vue', './field-parts.text-model'],
  ] as const) {
    const adapter = fileOf(item, adapterPath);
    const fieldIndex = fileOf(item, 'field-parts.ts');
    assert.ok(adapter && fieldIndex, item.name);
    assert.ok(sourceImports(adapterPath, adapter).some(({ name }) => name === './field-parts'));
    assert.ok(sourceImports('field-parts.ts', fieldIndex).some(({ name }) => name === helper));
  }
  for (const privateModule of ['./field-parts.reset', './field-parts.text-model']) {
    assert.ok(
      react.items.every(({ files }) =>
        files.every(({ path }) => !path.endsWith(`${privateModule.slice(2)}.ts`)),
      ),
    );
    assert.ok(!Object.hasOwn(vuePackage.exports, privateModule));
  }
});

await test('Vue Radio installs its native adapter and re-exports its own field group', () => {
  const radio = vue.items.find(({ name }) => name === 'radio');
  assert.ok(radio);
  assert.deepEqual(ownFiles(radio), ['Radio.vue', 'index.ts', 'radio.styles.ts']);
  assert.deepEqual(radio.registryDependencies, ['dads-theme']);
  assert.deepEqual(radio.dependencies, [cnPin]);
  const source = fileOf(radio, 'Radio.vue');
  assert.ok(source);
  assert.ok(sourceImports('Radio.vue', source).some(({ name }) => name === './field-parts'));
  assert.match(
    fileOf(radio, 'index.ts') ?? '',
    /export \{ FieldPartsGroup as RadioGroup \} from '\.\/field-parts'/,
  );
  const fieldIndex = fileOf(radio, 'field-parts.ts') ?? '';
  for (const part of ['FieldPartsGroup.vue', 'FieldPartsChoice.vue', 'field-parts.context.ts']) {
    assert.ok(
      radio.files.some(({ path }) => path === part),
      part,
    );
    assert.ok(fieldIndex.includes(`'./${part.replace(/\.ts$/, '')}'`), part);
  }
  assert.ok(!radio.files.some(({ path }) => path === 'FieldPartsChevron.vue'));
});

await test('Vue Accordion and Disclosure each install their own details-state helper', () => {
  for (const name of ['accordion', 'disclosure']) {
    const component = vue.items.find((item) => item.name === name);
    assert.ok(component, name);
    assert.deepEqual(component.registryDependencies, ['dads-theme']);
    assert.equal(
      fileOf(component, 'details-state.ts'),
      text('packages/vue/src/details-state/details-state.ts'),
    );
    const path = `${name[0]!.toUpperCase()}${name.slice(1)}.vue`;
    const source = fileOf(component, path);
    assert.ok(source && sourceImports(path, source).some(({ name }) => name === './details-state'));
  }
  assert.ok(
    react.items.every(({ files }) => files.every(({ path }) => path !== 'details-state.ts')),
  );
});

await test('search-box and table-control install one shared search icon path', () => {
  const source = text('packages/styles/src/icons.styles.ts');
  for (const items of [react.items, vue.items]) {
    for (const name of ['search-box', 'table-control']) {
      const item = items.find((entry) => entry.name === name);
      assert.ok(item, name);
      assert.equal(fileOf(item, 'icons.styles.ts'), source, `${name} must copy icons.styles.ts`);
    }
  }
});

await test('Vue SearchBox installs its native scope and icon with its own field parts and the button', () => {
  const searchBox = vue.items.find(({ name }) => name === 'search-box');
  assert.ok(searchBox);
  assert.deepEqual(ownFiles(searchBox), [
    'SearchBox.vue',
    'SearchBoxIcon.vue',
    'SearchBoxScope.vue',
    'index.ts',
    'search-box.styles.ts',
  ]);
  assert.deepEqual(searchBox.registryDependencies, ['button', 'dads-theme']);
  assert.deepEqual(searchBox.dependencies, [cnPin]);
  const adapter = fileOf(searchBox, 'SearchBox.vue');
  assert.ok(adapter);
  assert.ok(sourceImports('SearchBox.vue', adapter).some(({ name }) => name === './field-parts'));
  assert.match(
    fileOf(searchBox, 'field-parts.ts') ?? '',
    /export \* from '\.\/field-parts\.text-model';/,
  );
  assert.equal(
    fileOf(searchBox, 'field-parts.text-model.ts'),
    text('packages/vue/src/field-parts/field-parts.text-model.ts'),
  );
});

await test('Vue DatePicker installs both calendar adapters and uses the single Select recipe', () => {
  const picker = vue.items.find(({ name }) => name === 'date-picker');
  assert.ok(picker);
  assert.deepEqual(ownFiles(picker), [
    'Calendar.vue',
    'DatePicker.vue',
    'DatePickerPanel.vue',
    'date-picker.model.ts',
    'date-picker.styles.ts',
    'date-picker.today.ts',
    'index.ts',
  ]);
  assert.deepEqual(picker.registryDependencies, ['button', 'dads-theme', 'select']);
  assert.deepEqual(picker.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  const panel = picker.files.find(({ path }) => path === 'DatePickerPanel.vue');
  const select = vue.items.find(({ name }) => name === 'select');
  const selectSource = select?.files.find(({ path }) => path === 'index.ts');
  assert.match(panel?.content ?? '', /import \{ selectStyles \} from '\.\.\/select'/);
  assert.match(selectSource?.content ?? '', /export \{ selectStyles \} from '\.\/select\.styles'/);
  assert.equal(
    vue.items.flatMap(({ files }) => files).filter(({ path }) => path === 'select.styles.ts')
      .length,
    1,
  );
});

await test('the adapters install every declaration of the editable recipes and models', () => {
  for (const [id, siblings] of Object.entries({
    accordion: ['accordion.styles.ts'],
    blockquote: ['blockquote.styles.ts'],
    breadcrumb: ['breadcrumb.styles.ts'],
    button: ['button.styles.ts'],
    'chip-label': ['chip-label.styles.ts'],
    'chip-tag': ['chip-tag.styles.ts'],
    card: ['card.styles.ts'],
    carousel: ['carousel.styles.ts', 'carousel.model.ts'],
    combobox: ['combobox.styles.ts', 'combobox.model.ts'],
    'date-picker': ['date-picker.styles.ts', 'date-picker.model.ts'],
    disclosure: ['disclosure.styles.ts'],
    divider: ['divider.styles.ts'],
    'description-list': ['description-list.styles.ts'],
    drawer: ['drawer.styles.ts'],
    'emergency-banner': ['emergency-banner.styles.ts'],
    'hamburger-menu-button': ['hamburger-menu-button.styles.ts', 'hamburger-menu-button.model.ts'],
    'field-parts': ['field-parts.styles.ts', 'field-parts.model.ts'],
    'header-container': ['header-container.styles.ts'],
    heading: ['heading.styles.ts'],
    'input-text': ['input-text.styles.ts'],
    'horizontal-menu': ['horizontal-menu.styles.ts'],
    image: ['image.styles.ts'],
    'language-selector': ['language-selector.styles.ts', 'language-selector.model.ts'],
    list: ['list.styles.ts'],
    'mega-menu': ['mega-menu.styles.ts'],
    'notice-block': ['notice-block.styles.ts'],
    'progress-indicator': ['progress-indicator.styles.ts', 'progress-indicator.model.ts'],
    'search-box': ['search-box.styles.ts'],
    radio: ['radio.styles.ts'],
    select: ['select.styles.ts'],
    'notification-banner': ['notification-banner.styles.ts', 'notification-banner.model.ts'],
    'page-navigation': ['page-navigation.styles.ts', 'page-navigation.model.ts'],
    'step-navigation': ['step-navigation.styles.ts', 'step-navigation.model.ts'],
    switch: ['switch.styles.ts'],
    tab: ['tab.styles.ts', 'tab.model.ts'],
    table: ['table.styles.ts'],
    'table-control': ['table-control.styles.ts', 'table-control.model.ts'],
    textarea: ['textarea.styles.ts', 'textarea.model.ts'],
    'utility-link': ['utility-link.styles.ts'],
    'modal-dialog': ['modal-dialog.styles.ts'],
    'menu-list': ['menu-list.styles.ts'],
    toc: ['toc.styles.ts'],
    'menu-list-box': ['menu-list-box.styles.ts'],
    'mobile-menu': ['mobile-menu.model.ts', 'mobile-menu.styles.ts'],
  })) {
    for (const name of siblings) {
      const source = `packages/${name.endsWith('.model.ts') ? 'core' : 'styles'}/src/${name}`;
      // Field parts are bundled into the form components that use them.
      const owner = id === 'field-parts' ? 'input-text' : id;
      for (const { items } of [react, vue]) {
        const item = items.find((i) => i.name === owner);
        assert.ok(item, owner);
        assertKeepsSource(fileOf(item, name), source);
      }
    }
  }
});

await test('Vue MegaMenu installs its public parts with the SDK bindings and the theme', () => {
  const menu = vue.items.find(({ name }) => name === 'mega-menu');
  assert.ok(menu);
  assert.deepEqual(ownFiles(menu), [
    'MegaMenu.vue',
    'MegaMenuDirectLink.vue',
    'MegaMenuLink.vue',
    'MegaMenuSection.vue',
    'index.ts',
    'mega-menu.styles.ts',
  ]);
  assert.deepEqual(menu.registryDependencies, ['dads-theme']);
  assert.deepEqual(menu.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
});

await test('Vue Switch installs its binary and mode sources with the shared field parts', () => {
  const item = vue.items.find(({ name }) => name === 'switch');
  assert.ok(item);
  assert.deepEqual(ownFiles(item), [
    'Switch.vue',
    'SwitchMode.vue',
    'SwitchModeButtons.vue',
    'index.ts',
    'switch.styles.ts',
  ]);
  assert.deepEqual(item.registryDependencies, ['dads-theme']);
  assert.deepEqual(item.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
});

await test('the Vue Drawer installs its close part, native modal, and hamburger control', () => {
  const drawer = vue.items.find((i) => i.name === 'drawer');
  assert.ok(drawer);
  assert.deepEqual(ownFiles(drawer), [
    'Drawer.vue',
    'DrawerClose.vue',
    'drawer.styles.ts',
    'index.ts',
  ]);
  assert.deepEqual(drawer.registryDependencies, [
    'dads-theme',
    'hamburger-menu-button',
    'modal-dialog',
  ]);
  assert.deepEqual(drawer.dependencies, [cnPin]);
});

await test('the Vue notification banner installs the status part and shared styles without an SDK binding', () => {
  const banner = vue.items.find((i) => i.name === 'notification-banner');
  assert.ok(banner);
  assert.deepEqual(ownFiles(banner), [
    'NotificationBanner.vue',
    'NotificationBannerStatus.vue',
    'index.ts',
    'notification-banner.model.ts',
    'notification-banner.styles.ts',
  ]);
  assert.deepEqual(banner.dependencies, [cnPin]);
  assert.deepEqual(banner.registryDependencies, ['dads-theme']);
});

await test('the Vue carousel installs its sibling parts and Vue Disclosure with pinned tabs dependencies', () => {
  const carousel = vue.items.find((i) => i.name === 'carousel');
  assert.ok(carousel);
  assert.deepEqual(ownFiles(carousel), [
    'Carousel.vue',
    'CarouselPageButton.vue',
    'CarouselSlideContent.vue',
    'CarouselSlideImage.vue',
    'CarouselSlidePanel.vue',
    'carousel.model.ts',
    'carousel.styles.ts',
    'index.ts',
  ]);
  assert.deepEqual(carousel.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(carousel.registryDependencies, ['dads-theme', 'disclosure']);
});

await test('Vue step navigation installs its badge without interactive SDK dependencies', () => {
  const item = vue.items.find((i) => i.name === 'step-navigation');
  assert.ok(item);
  assert.deepEqual(ownFiles(item), [
    'StepNavigation.vue',
    'StepNavigationBadge.vue',
    'index.ts',
    'step-navigation.model.ts',
    'step-navigation.styles.ts',
  ]);
  assert.deepEqual(item.dependencies, [cnPin]);
  assert.deepEqual(item.registryDependencies, ['dads-theme']);
});

await test('the Vue horizontal menu installs its local recipe and pinned SDK dependencies', () => {
  const menu = vue.items.find((i) => i.name === 'horizontal-menu');
  assert.ok(menu);
  assert.deepEqual(ownFiles(menu), ['HorizontalMenu.vue', 'horizontal-menu.styles.ts', 'index.ts']);
  const component = menu.files.find((file) => file.path === 'HorizontalMenu.vue');
  assert.ok(component);
  assert.ok(
    sourceImports(component.path, component.content).some(
      (dep) => dep.name === './horizontal-menu.styles',
    ),
  );
  assert.deepEqual(menu.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(menu.registryDependencies, ['dads-theme']);
});

await test('the Vue MobileMenu installs both navigation parts and composes the Drawer and MenuList', () => {
  const menu = vue.items.find((i) => i.name === 'mobile-menu');
  assert.ok(menu);
  assert.deepEqual(ownFiles(menu), [
    'MobileMenu.vue',
    'MobileMenuLink.vue',
    'MobileMenuNavigation.vue',
    'index.ts',
    'mobile-menu.model.ts',
    'mobile-menu.styles.ts',
  ]);
  assert.deepEqual(menu.registryDependencies, [
    'dads-theme',
    'drawer',
    'hamburger-menu-button',
    'menu-list',
  ]);
  assert.deepEqual(menu.dependencies, []);
});

await test('the Vue tab installs both panel modes, the shared model and its pinned SDK dependencies', () => {
  const tab = vue.items.find((i) => i.name === 'tab');
  assert.ok(tab);
  assert.deepEqual(ownFiles(tab), [
    'Tab.vue',
    'TabApplication.vue',
    'TabService.vue',
    'index.ts',
    'tab.model.ts',
    'tab.styles.ts',
  ]);
  assert.deepEqual(tab.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(tab.registryDependencies, ['dads-theme']);
});

await test('the Vue image slider installs its wrapper and depends on Vue Carousel without copying it', () => {
  const slider = vue.items.find((i) => i.name === 'image-slider');
  assert.ok(slider);
  assert.deepEqual(ownFiles(slider), ['ImageSlider.vue', 'index.ts']);
  assert.deepEqual(slider.dependencies, []);
  assert.deepEqual(slider.registryDependencies, ['carousel', 'dads-theme']);
  assert.match(
    fileOf(slider, 'ImageSlider.vue') ?? '',
    /import \{ Carousel \} from ['"]\.\.\/carousel['"]/,
  );
});

await test('the Vue table installs its scroll and sort parts with pinned dependencies', () => {
  const table = vue.items.find((i) => i.name === 'table');
  assert.ok(table);
  assert.deepEqual(ownFiles(table), [
    'Table.vue',
    'TableScroll.vue',
    'TableSortHeader.vue',
    'index.ts',
    'table.styles.ts',
  ]);
  assert.deepEqual(table.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(table.registryDependencies, ['dads-theme']);
});

await test('FileUpload installs portable models and adapter-local native helpers', () => {
  const vueUpload = vue.items.find((item) => item.name === 'file-upload');
  const reactUpload = react.items.find((item) => item.name === 'file-upload');
  assert.ok(vueUpload && reactUpload);
  const uploads = [reactUpload, vueUpload];
  assert.deepEqual(ownFiles(reactUpload), [
    'file-upload.drop-model.ts',
    'file-upload.drop.ts',
    'file-upload.files.ts',
    'file-upload.model.ts',
    'file-upload.styles.ts',
    'file-upload.tsx',
    'index.ts',
  ]);
  assert.deepEqual(ownFiles(vueUpload), [
    'FileUpload.vue',
    'file-upload.drop-model.ts',
    'file-upload.files.ts',
    'file-upload.model.ts',
    'file-upload.styles.ts',
    'index.ts',
  ]);
  assert.equal(existsSync('packages/core/src/file-upload.drop-events.ts'), false);
  assert.equal(existsSync('packages/core/src/file-upload.files.ts'), false);
  for (const path of [
    'packages/core/src/file-upload.drop-model.ts',
    'packages/core/src/file-upload.model.ts',
    'packages/styles/src/file-upload.styles.ts',
  ]) {
    for (const upload of uploads) assertKeepsSource(fileOf(upload, basename(path)), path);
    assert.doesNotMatch(
      text(path),
      /\b(?:Document|HTMLElement|HTMLInputElement|DragEvent|DataTransfer|FileList|ownerDocument|defaultView|addEventListener|removeEventListener|setTimeout|clearTimeout)\b|\.focus\(|\.files\s*=/,
    );
  }
  for (const [framework, upload, component, listener] of [
    ['react', reactUpload, 'file-upload.tsx', 'file-upload.drop.ts'],
    ['vue', vueUpload, 'FileUpload.vue', 'FileUpload.vue'],
  ] as const) {
    const nativeFiles = upload.files.find((file) => basename(file.path) === 'file-upload.files.ts');
    assert.ok(nativeFiles);
    assert.equal(
      nativeFiles.content,
      text(`packages/${framework}/src/file-upload/file-upload.files.ts`).replace(
        '@dads-ui/core/file-upload.model',
        './file-upload.model',
      ),
    );
    assert.match(nativeFiles.content, /new DataTransfer\(\)/);
    assert.match(nativeFiles.content, /input\.files\s*=/);
    const entry = upload.files.find((file) => basename(file.path) === component);
    assert.ok(
      entry &&
        sourceImports(entry.path, entry.content).some(({ name }) => name === './file-upload.files'),
    );
    const drop = upload.files.find((file) => basename(file.path) === listener);
    assert.ok(drop);
    assert.match(drop.content, /\.addEventListener\('drop'/);
    assert.match(drop.content, /\.focus\(/);
  }
});

await test('Vue FileUpload resolves the Button-owned recipe', () => {
  const upload = vue.items.find((item) => item.name === 'file-upload');
  const button = vue.items.find((item) => item.name === 'button');
  assert.ok(upload && button);
  assert.deepEqual(upload.registryDependencies, ['button', 'checkbox', 'dads-theme']);
  assert.deepEqual(ownFiles(button), [
    'Button.vue',
    'ButtonLink.vue',
    'button.classes.ts',
    'button.styles.ts',
    'button.test.ts',
    'index.ts',
  ]);
  for (const [item, path, specifier] of [
    [upload, 'FileUpload.vue', '../button'],
    [button, 'Button.vue', './button.classes'],
    [button, 'index.ts', './button.classes'],
  ] as const) {
    const file = item.files.find((file) => file.path === path);
    assert.ok(
      file && sourceImports(path, file.content).some(({ name }) => name === specifier),
      `${item.name}/${path}`,
    );
  }
});

await test('Vue progress-indicator installs its graphic and uses the existing theme and notices', () => {
  const item = vue.items.find((item) => item.name === 'progress-indicator');
  assert.ok(item);
  assert.deepEqual(ownFiles(item), [
    'ProgressIndicator.vue',
    'ProgressIndicatorGraphic.vue',
    'index.ts',
    'progress-indicator.model.ts',
    'progress-indicator.styles.ts',
  ]);
  assertKeepsSource(
    fileOf(item, 'ProgressIndicatorGraphic.vue'),
    'packages/vue/src/progress-indicator/ProgressIndicatorGraphic.vue',
  );
  assert.deepEqual(item.registryDependencies, ['dads-theme']);
});

await test('the Vue table-control installs all parts and its pinned pagination dependencies', () => {
  const control = vue.items.find((i) => i.name === 'table-control');
  assert.ok(control);
  assert.deepEqual(ownFiles(control), [
    'TableControl.vue',
    'TableControlPageSize.vue',
    'TableControlPagination.vue',
    'TableControlSearch.vue',
    'index.ts',
    'table-control.model.ts',
    'table-control.styles.ts',
  ]);
  assert.deepEqual(control.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(control.registryDependencies, ['dads-theme']);
});

await test('the Vue menu-list-box installs its item part, menu list, and pinned SDK dependencies', () => {
  const box = vue.items.find((i) => i.name === 'menu-list-box');
  assert.ok(box);
  assert.deepEqual(ownFiles(box), [
    'MenuListBox.vue',
    'MenuListBoxItem.vue',
    'index.ts',
    'menu-list-box.styles.ts',
  ]);
  assert.deepEqual(box.registryDependencies, ['dads-theme', 'menu-list']);
  assert.deepEqual(box.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
});

await test('the Vue language selector installs its Vue source, focus model and pinned SDK dependencies', () => {
  const languageSelector = vue.items.find((i) => i.name === 'language-selector');
  assert.ok(languageSelector);
  assert.deepEqual(ownFiles(languageSelector), [
    'LanguageSelector.vue',
    'index.ts',
    'language-selector.model.ts',
    'language-selector.styles.ts',
  ]);
  assert.deepEqual(languageSelector.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
    cnPin,
  ]);
  assert.deepEqual(languageSelector.registryDependencies, ['dads-theme']);
});

await test('the Vue textarea installs its counter and shared field helper without an SDK dependency', () => {
  const textarea = vue.items.find((i) => i.name === 'textarea');
  assert.ok(textarea);
  assert.ok(textarea.files.some(({ path }) => path === 'field-parts.reset.ts'));
  assert.deepEqual(ownFiles(textarea), [
    'Textarea.vue',
    'TextareaCounter.vue',
    'index.ts',
    'textarea.model.ts',
    'textarea.styles.ts',
  ]);
  assert.deepEqual(textarea.dependencies, [cnPin]);
  assert.deepEqual(textarea.registryDependencies, ['dads-theme']);
});

await test('the installed theme carries every official DADS token and the committed Tailwind bindings', () => {
  assert.equal(tailwindCss, text('packages/styles/tailwind.css'));
  assert.doesNotMatch(tailwindCss, /\*: initial/);
  assert.deepEqual(
    Object.keys(designTokens),
    [...text(officialTokens).matchAll(/^\s*--([\w-]+):/gm)].map(([, name]) => name),
  );
  assert.equal(designTokens['color-key-900'], 'var(--color-primitive-blue-900)');
  // Every official theme variable and text style, under its official name.
  assert.deepEqual(Object.keys(theme), Object.keys(pluginTheme));
  for (const name of Object.keys(pluginTheme))
    assert.match(tailwindCss, new RegExp(`^  --${name}: `, 'mu'), name);
  assert.deepEqual(Object.keys(textStyles), Object.keys(pluginTextStyles));
  assert.equal(Object.keys(textStyles).length, 55);
  for (const name of Object.keys(pluginTextStyles))
    assert.ok(tailwindCss.includes(`@utility ${name} {`), name);
  assert.doesNotMatch(tailwindCss, /dads/u);
  const installedTheme = [react, vue].flatMap(({ items }) =>
    items.filter((item) => item.name === 'dads-theme'),
  );
  for (const item of installedTheme) {
    const sheet = item.files.map((file) => file.content).join('\n');
    assert.doesNotMatch(sheet, /\*: initial/);
    assert.ok(sheet.includes(tailwindCss));
    assert.ok(sheet.includes(tokensCss));
    assert.match(sheet, /--radius-8: var\(--border-radius-8\);/);
    assert.match(sheet, /@utility text-std-16N-170 \{/);
  }
});

await test('the Combobox policy has no SDK imports in source or installed items', () => {
  assert.deepEqual(
    sourceImports('combobox.model.ts', text('packages/core/src/combobox.model.ts')),
    [],
  );
  for (const { items } of [react, vue]) {
    const model = items
      .find(({ name }) => name === 'combobox')
      ?.files.find(({ path }) => basename(path) === 'combobox.model.ts');
    assert.ok(model);
    assert.deepEqual(sourceImports(model.path, model.content), []);
  }
});

await test('shared layers do not depend on rendering frameworks', () => {
  for (const layer of ['core', 'styles']) {
    const dir = `packages/${layer}/src`;
    for (const name of readdirSync(dir))
      for (const dep of sourceImports(name, text(`${dir}/${name}`))) {
        assert.match(
          dep.name,
          layer === 'core'
            ? /^(?:\.\/|@ui-sdk\/core(?:\/|$))/
            : /^(?:\.\/|cn(?:\/config)?$|@dads-ui\/styles\/dads-cn$)/,
        );
      }
  }
  for (const layer of ['core', 'styles'])
    assert.doesNotMatch(
      text(`packages/${layer}/package.json`),
      /"(?:react(?:-dom)?|vue|@(?:ui-sdk|dads-ui)\/(?:react|vue))"/,
    );
});

await test('an independent app can read the contracts, standalone CSS and selection model without React or Vue', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dads-core-'));
  try {
    for (const path of [
      'packages/core/catalog.json',
      officialTokens,
      'packages/core/src/combobox.model.ts',
    ])
      cpSync(path, join(dir, basename(path)));
    execFileSync(
      process.execPath,
      [
        '--no-install',
        '-e',
        `
      import assert from 'node:assert/strict';
      import catalog from './catalog.json';
      import { listedValue } from './combobox.model.ts';
      assert.equal(catalog.components.length, 47);
      assert.equal(listedValue('other', ['Japan']), null);
      assert.doesNotMatch(await Bun.file('tokens.css').text(), /@import/);
      for (const name of ['react', 'vue']) assert.throws(() => require.resolve(name));
    `,
      ],
      { cwd: dir },
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

await test('co-located tests install with their component and keep test packages out of runtime', () => {
  for (const { index, items } of [react, vue]) {
    const button = items.find(({ name }) => name === 'button');
    assert.ok(button);
    assert.deepEqual(
      button.files.filter(({ role }) => role === 'test').map(({ path }) => path),
      [index.framework === 'react' ? 'button.test.tsx' : 'button.test.ts'],
    );
    assert.deepEqual(button.devDependencies, [
      `vitest-browser-${index.framework}@${manifest.devDependencies[`vitest-browser-${index.framework}`]}`,
      `vitest@${manifest.devDependencies.vitest}`,
    ]);
    for (const item of items) {
      assert.doesNotMatch(item.dependencies.join(), /vitest/, item.name);
      for (const file of item.files.filter(
        ({ role, path }) => role === 'source' && /\.(?:tsx?|vue)$/.test(path),
      ))
        for (const { name } of sourceImports(file.path, file.content))
          assert.ok(
            name !== '../dads-testing' && !name.startsWith('vitest'),
            `${item.name}/${file.path} imports ${name}`,
          );
    }
  }
});

await test('no installed item reaches code shared with other components through the registry', () => {
  const allowed = new Set([...ids, 'dads-testing', 'dads-theme', 'notices']);
  for (const { index, items } of [react, vue]) {
    for (const id of sharedIds)
      assert.ok(!items.some(({ name }) => name === id), `${index.framework}/${id}`);
    for (const item of items)
      for (const dependency of item.registryDependencies)
        assert.ok(allowed.has(dependency), `${index.framework}/${item.name} → ${dependency}`);
  }
});

await test('bundling keeps only the shared declarations an item uses and pastes single uses in place', () => {
  const reactButton = react.items.find(({ name }) => name === 'button');
  const vueButton = vue.items.find(({ name }) => name === 'button');
  assert.ok(reactButton && vueButton);

  const recipe = fileOf(reactButton, 'button.styles.ts') ?? '';
  // The shared cn configuration is pasted in; only the cn package stays an import.
  assert.deepEqual(
    sourceImports('button.styles.ts', recipe).map(({ name }) => name),
    ['cn/config'],
  );
  assert.match(recipe, /\bcreateCn\b/);
  assert.match(recipe, /const focusHalo = cn\(/);
  assert.doesNotMatch(recipe, /choiceValidity|from '\.\/dads-cn'|from '\.\/presets\.styles'/);
  assert.match(fileOf(reactButton, 'button.tsx') ?? '', /^function isAriaDisabled\(/m);
  assert.ok(!reactButton.files.some(({ path }) => path === 'aria-disabled.ts'));

  // Both Vue button SFCs need the rule, so it stays one editable module inside the item.
  assert.equal(fileOf(vueButton, 'aria-disabled.ts'), text('packages/core/src/aria-disabled.ts'));
  for (const sfc of ['Button.vue', 'ButtonLink.vue']) {
    const source = fileOf(vueButton, sfc);
    assert.ok(source, sfc);
    assert.ok(
      sourceImports(sfc, source).some(({ name }) => name === './aria-disabled'),
      sfc,
    );
  }
  const attrs = fileOf(vueButton, 'typed-attrs.ts') ?? '';
  const exported = [...attrs.matchAll(/^export (?:function|const|type|interface) (\w+)/gm)].map(
    ([, name]) => name,
  );
  assert.deepEqual(exported, ['typedAttrs']);
});

await test('writing the registry to a directory removes item JSON it no longer builds', () => {
  const out = mkdtempSync(join(tmpdir(), 'dads-registry-out-'));
  try {
    mkdirSync(join(out, 'react'));
    writeFileSync(join(out, 'react/removed-item.json'), '{}');
    writeFileSync(join(out, 'react/notes.txt'), 'kept');
    const run = spawnSync(process.execPath, ['scripts/registry.ts', out], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(existsSync(join(out, 'react/removed-item.json')), false);
    assert.ok(existsSync(join(out, 'react/notes.txt')));
    assert.ok(existsSync(join(out, 'react/button.json')));
    assert.ok(existsSync(join(out, 'vue/registry.json')));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
