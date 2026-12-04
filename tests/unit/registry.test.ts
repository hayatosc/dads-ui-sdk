import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, posix } from 'node:path';
import { test } from 'node:test';
import { transform } from 'lightningcss';
import { transformCss } from '@shadcn/registry/internal/updaters/update-css';
import { parse } from 'postcss';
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
import tokens from '../../packages/tokens/tokens.json';
import vuePackage from '../../packages/vue/package.json';
import { buildRegistry, sourceImports } from '../../scripts/registry';
import { tailwindCss, tokenVariables, variablesCss } from '../../scripts/tokens';

await test('installed DADS utilities and variants coexist with consumer definitions', async () => {
  const consumer = `
    @utility content-empty { content: "Consumer"; }
    @custom-variant enabled-hover (&.my-state);
    @tailwind utilities;
  `;
  const candidates = ['content-empty', 'enabled-hover:underline'];
  const baseline = (await compile(consumer)).build(candidates);
  const consumerRules = parse(baseline).nodes.filter((node) => node.type === 'rule');
  assert.equal(consumerRules.length, 2);
  for (const framework of ['react', 'vue'] as const) {
    const theme = buildRegistry(framework).items.find((item) => item.name === 'dads-theme');
    assert.ok(theme);
    let sheet: string;
    if (framework === 'react') {
      assert.ok(theme.css);
      sheet = await transformCss(consumer, theme.css);
    } else {
      const source = theme.files.find((file) => file.path === 'dads-theme.css');
      assert.ok(source?.content);
      const css = parse(source.content);
      css.walkAtRules('import', (rule) => {
        assert.equal(rule.params, "'./dads-notices.css'");
        rule.remove();
      });
      sheet = `${css.toString()}\n${consumer}`;
    }
    const built = (await compile(sheet)).build([
      ...candidates,
      'dads-component-defaults',
      'dads-content-empty',
      'dads-enabled-hover:underline',
      'dads-tab-idle-hover:underline',
      'dads-forced-disabled-control:border-[GrayText]',
    ]);
    const rules = parse(built).nodes.filter((node) => node.type === 'rule');
    for (const previous of consumerRules) {
      assert.equal(
        rules.find((node) => node.selector === previous.selector)?.toString(),
        previous.toString(),
      );
    }
    assert.match(built, /\.dads-component-defaults\s*\{\s*--spacing: var\(--dads-space\);/u);
    assert.doesNotMatch(built, /\[class[*^]=['"] ?dads-/u);
    assert.match(built, /\.dads-content-empty\s*\{\s*content: '';/u);
    assert.match(built, /\.dads-enabled-hover\\:underline/u);
    assert.match(built, /\.dads-tab-idle-hover\\:underline/u);
    assert.match(built, /\.dads-forced-disabled-control\\:border-/u);
  }
});

const text = (path: string) => readFileSync(path, 'utf8');
const ids = catalog.components.map((c) => c.id).sort();
const react = buildRegistry('react');
const vue = buildRegistry('vue');

await test('each supported DADS entry has an installable React component, example and browser test', () => {
  assert.equal(catalog.version, '2.18.3');
  assert.equal(new Set(ids).size, 47);
  assert.deepEqual(Object.keys(sources.examples).sort(), ids);
  assert.deepEqual(
    react.items.filter((i) => i.type === 'registry:ui').map((i) => i.name),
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
      assert.equal(path, `./src/${id}.vue`);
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
    vue.items.filter((i) => i.type === 'registry:ui').map((i) => i.name),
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
        assert.ok(installedPins.has(dependency), `@${index.name}/${name}: ${dependency}`);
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
  for (const { index, items } of [react, vue]) {
    const named = new Map(items.map((i) => [`@${index.name}/${i.name}`, i]));
    const destinations = new Set<string>();
    const visit = (name: string, path: string[] = []) => {
      const item = named.get(name);
      assert.ok(item && !path.includes(name), [...path, name].join(' → '));
      for (const ref of item.registryDependencies) visit(ref, [...path, name]);
    };
    for (const [name, item] of named) {
      visit(name);
      for (const file of item.files) {
        const dest = file.target ?? file.path;
        assert.ok(!destinations.has(dest), dest);
        destinations.add(dest);
        assert.doesNotMatch(file.content, /(?:from\s+|import\s+|@import\s+)['"]@dads-ui\//);
      }
      assert.doesNotMatch(item.dependencies.join(), /workspace:|@dads-ui\//);
    }
    assert.deepEqual(named.get(`@${index.name}/button`)?.dependencies, []);
    const merger = named.get(`@${index.name}/dads-cn`);
    assert.deepEqual(merger?.dependencies, ['cn@0.5.2']);
    assert.match(merger?.files[0]?.content ?? '', /dads-focus-halo-inset-6/);
    assert.deepEqual(named.get(`@${index.name}/button`)?.registryDependencies, [
      `@${index.name}/aria-disabled`,
      `@${index.name}/dads-cn`,
      `@${index.name}/dads-theme`,
      `@${index.name}/style-presets`,
      ...(index.name === 'dads-vue' ? ['@dads-vue/typed-attrs'] : []),
    ]);
    assert.deepEqual(named.get(`@${index.name}/dads-theme`)?.registryDependencies, [
      `@${index.name}/notices`,
    ]);
    const legal = named
      .get(`@${index.name}/notices`)
      ?.files.map((f) => f.content)
      .join('\n');
    for (const name of readdirSync('licenses'))
      assert.ok(legal?.includes(text(`licenses/${name}`)), name);
  }
  assert.equal(
    react.items.find((i) => i.name === 'dads-theme')?.cssVars?.theme['color-dads-key-900'],
    'var(--color-key-900)',
  );
  const reactTheme = react.items.find((item) => item.name === 'dads-theme');
  for (const directive of Object.keys(reactTheme?.css ?? {})) {
    assert.match(directive, /^@(?:custom-variant|utility) dads-/u);
  }
  assert.deepEqual(reactTheme?.css?.['@custom-variant dads-tab-idle-hover'], {
    '@media (hover: hover)': {
      "&:not([aria-selected='true'], [aria-current]):hover > span": { '@slot': {} },
    },
  });
  assert.deepEqual(reactTheme?.css?.['@custom-variant dads-forced-disabled-control'], {
    '@media (forced-colors: active)': {
      "&:is(:disabled, [aria-disabled='true'])": { '@slot': {} },
    },
  });
  assert.deepEqual(reactTheme?.css?.['@utility dads-content-empty'], { content: "''" });
  assert.ok(
    Object.keys(reactTheme?.cssVars?.theme ?? {}).every(
      (token) => !token.includes('catalogue') && !token.includes('*'),
    ),
  );
  const toc = vue.items.find((i) => i.name === 'toc');
  assert.deepEqual(toc?.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/list',
    '@dads-vue/style-presets',
  ]);
  assert.deepEqual(toc?.files.map((file) => file.path).sort(), [
    'toc.list.vue',
    'toc.styles.ts',
    'toc.vue',
  ]);
});

function assertInstalledSourceGraph({ index, items }: ReturnType<typeof buildRegistry>) {
  const named = new Map(items.map((item) => [`@${index.name}/${item.name}`, item]));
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
      for (const file of named.get(entry)?.files ?? []) available.add(basename(file.path));
    for (const { path, content } of item.files) {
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
              /^\.\.?\//.test(name) ? [name] : [],
            )
          : [];
      const dependencies: string[] = [];
      for (const specifier of local) {
        const target = posix.normalize(specifier);
        const candidates = css
          ? [target]
          : [target, `${target}.ts`, `${target}.tsx`, `${target}.vue`];
        const resolved = candidates.find((candidate) => available.has(candidate));
        assert.ok(resolved, `${index.name}: ${path} -> ${specifier}`);
        dependencies.push(resolved);
      }
      edges.set(basename(path), dependencies);
    }
  }
  const checked = new Set<string>();
  const visit = (file: string, active: string[]) => {
    assert.ok(!active.includes(file), `${index.name}: ${[...active, file].join(' -> ')}`);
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
    for (const filename of readdirSync(dir)) {
      const path = `${dir}/${filename}`;
      assert.doesNotMatch(text(path), localCheck, `${path}: use isAriaDisabled`);
    }
  }
});

await test('one dependency supplies the ARIA disabled rule to all affected items', () => {
  for (const value of [true, 'true']) assert.equal(isAriaDisabled(value), true);
  for (const value of [false, 'false', undefined, null, '', 'TRUE', 1])
    assert.equal(isAriaDisabled(value), false);

  for (const { index, items } of [react, vue]) {
    const ref = `@${index.name}/aria-disabled`;
    const helper = items.find(({ name }) => name === 'aria-disabled');
    assert.ok(helper);
    assert.equal(helper.type, 'registry:lib');
    assert.deepEqual(helper.dependencies, []);
    assert.deepEqual(helper.registryDependencies, [`@${index.name}/notices`]);
    assert.deepEqual(
      items
        .filter(({ registryDependencies }) => registryDependencies.includes(ref))
        .map(({ name }) => name),
      [
        'button',
        'checkbox',
        'chip-tag',
        'date-picker',
        'hamburger-menu-button',
        'input-text',
        ...(index.name === 'dads-vue' ? ['menu-list-box'] : []),
        'radio',
        'select',
        'textarea',
      ],
    );
    assert.deepEqual(
      items.flatMap((item) =>
        item.files
          .filter(({ path }) => basename(path) === 'aria-disabled.ts')
          .map(({ content }) => [item.name, content]),
      ),
      [['aria-disabled', text('packages/core/src/aria-disabled.ts')]],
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
    /dads-theme\.css -> dads-theme\.css/,
  );
});

await test('InputText installs a private shared field-parts helper in both registries', () => {
  for (const { index, items } of [react, vue]) {
    const input = items.find(({ name }) => name === 'input-text');
    const field = items.find(({ name }) => name === 'field-parts');
    assert.ok(input && field);
    assert.equal(input.type, 'registry:ui');
    assert.equal(field.type, 'registry:lib');
    assert.deepEqual(input.registryDependencies, [
      `@${index.name}/aria-disabled`,
      `@${index.name}/dads-cn`,
      `@${index.name}/dads-theme`,
      `@${index.name}/field-parts`,
      `@${index.name}/style-presets`,
      ...(index.name === 'dads-vue' ? ['@dads-vue/typed-attrs'] : []),
    ]);
    assert.deepEqual(field.registryDependencies, [
      `@${index.name}/dads-cn`,
      `@${index.name}/dads-theme`,
      `@${index.name}/style-presets`,
    ]);
    assert.deepEqual(input.dependencies, []);
    assert.ok(
      field.files.some(
        ({ path }) =>
          basename(path) === (index.name === 'dads' ? 'field-parts.tsx' : 'field-parts.vue'),
      ),
    );
    assert.equal(
      field.files.find(({ path }) => basename(path) === 'field-parts.text-edit.ts')?.content,
      index.name === 'dads-vue' ? text('packages/vue/src/field-parts.text-edit.ts') : undefined,
    );
  }
});

await test('only Vue Checkbox ships Vue equality and uses the shared form reset helper', () => {
  const dependedOnVueShared = [...react.items, ...vue.items].filter(({ dependencies }) =>
    dependencies.some((dependency) => dependency.startsWith('@vue/shared@')),
  );
  const checkbox = vue.items.find(({ name }) => name === 'checkbox');
  const field = vue.items.find(({ name }) => name === 'field-parts');
  assert.ok(checkbox && field);
  assert.deepEqual(dependedOnVueShared, [checkbox]);
  assert.deepEqual(checkbox.dependencies, [`@vue/shared@${manifest.dependencies.vue}`]);
  assert.equal(vuePackage.dependencies['@vue/shared'], manifest.dependencies.vue);
  assert.deepEqual(checkbox.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.ok(field.files.some(({ path }) => path === 'field-parts.reset.ts'));
});

await test('Vue Select installs its native adapter with private field chevron and reset helpers', () => {
  const select = vue.items.find(({ name }) => name === 'select');
  const input = vue.items.find(({ name }) => name === 'input-text');
  const field = vue.items.find(({ name }) => name === 'field-parts');
  assert.ok(select && input && field);
  assert.deepEqual(select.files.map(({ path }) => path).sort(), ['select.styles.ts', 'select.vue']);
  assert.deepEqual(select.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(select.dependencies, []);
  assert.equal(field.type, 'registry:lib');
  const fieldSources = readdirSync('packages/vue/src', { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.startsWith('field-parts.'))
    .map((entry) => entry.name);
  assert.ok(fieldSources.includes('field-parts.chevron.vue'));
  assert.ok(fieldSources.includes('field-parts.reset.ts'));
  assert.deepEqual(
    field.files.map(({ path }) => path).sort(),
    [...fieldSources, 'field-parts.model.ts', 'field-parts.styles.ts'].sort(),
  );
  const helper = field.files.find(({ path }) => path === 'field-parts.reset.ts');
  assert.equal(helper?.content, text('packages/vue/src/field-parts.reset.ts'));
  const textReset = field.files.find(({ path }) => path === 'field-parts.text-reset.ts');
  assert.ok(textReset);
  assert.equal(textReset.content, text('packages/vue/src/field-parts.text-reset.ts'));
  const search = vue.items.find(({ name }) => name === 'search-box');
  assert.ok(search);
  for (const [item, helper] of [
    [select, './field-parts.reset'],
    [input, './field-parts.text-reset'],
    [search, './field-parts.text-reset'],
  ] as const) {
    const adapter = item.files.find(({ path }) => path === `${item.name}.vue`);
    assert.ok(adapter);
    assert.ok(sourceImports(adapter.path, adapter.content).some(({ name }) => name === helper));
  }
  for (const privateModule of ['./field-parts.reset', './field-parts.text-reset']) {
    assert.ok(
      react.items.every(({ files }) =>
        files.every(({ path }) => !path.endsWith(`${privateModule.slice(2)}.ts`)),
      ),
    );
    assert.ok(!Object.hasOwn(vuePackage.exports, privateModule));
  }
});

await test('Vue Radio installs its native adapter and re-exports the private field group', () => {
  const radio = vue.items.find(({ name }) => name === 'radio');
  const field = vue.items.find(({ name }) => name === 'field-parts');
  assert.ok(radio && field);
  assert.deepEqual(radio.files.map(({ path }) => path).sort(), ['radio.styles.ts', 'radio.vue']);
  assert.deepEqual(radio.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(radio.dependencies, []);
  const source = radio.files.find(({ path }) => path === 'radio.vue');
  assert.ok(source);
  const imports = sourceImports(source.path, source.content).map(({ name }) => name);
  for (const part of ['field-parts.group.vue', 'field-parts.choice.vue', 'field-parts.context']) {
    assert.ok(imports.includes(`./${part}`), part);
    assert.ok(
      field.files.some(({ path }) => path === part || path === `${part}.ts`),
      part,
    );
  }
});

await test('Vue Accordion and Disclosure install the private details-state helper transitively', () => {
  const state = vue.items.find(({ name }) => name === 'details-state');
  assert.ok(state);
  assert.equal(state.type, 'registry:lib');
  assert.deepEqual(state.dependencies, []);
  assert.deepEqual(
    state.files.map(({ path }) => path),
    ['details-state.ts'],
  );
  assert.equal(state.files[0]?.content, text('packages/vue/src/details-state.ts'));
  assert.equal(
    react.items.some(({ name }) => name === 'details-state'),
    false,
  );

  for (const name of ['accordion', 'disclosure']) {
    const component = vue.items.find((item) => item.name === name);
    assert.ok(component, name);
    assert.deepEqual(component.registryDependencies, [
      '@dads-vue/dads-cn',
      '@dads-vue/dads-theme',
      '@dads-vue/details-state',
      '@dads-vue/style-presets',
      '@dads-vue/typed-attrs',
    ]);
    const source = component.files.find(({ path }) => path === `${name}.vue`);
    assert.ok(
      source &&
        sourceImports(source.path, source.content).some(({ name }) => name === './details-state'),
    );
  }
});

await test('Vue SearchBox installs its native scope and icon with the shared field and button', () => {
  const searchBox = vue.items.find(({ name }) => name === 'search-box');
  assert.ok(searchBox);
  assert.deepEqual(searchBox.files.map(({ path }) => path).sort(), [
    'search-box.icon.vue',
    'search-box.scope.vue',
    'search-box.styles.ts',
    'search-box.vue',
  ]);
  assert.deepEqual(searchBox.registryDependencies, [
    '@dads-vue/button',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(searchBox.dependencies, []);

  const adapter = searchBox.files.find(({ path }) => path === 'search-box.vue');
  const field = vue.items.find(({ name }) => name === 'field-parts');
  assert.ok(adapter && field);
  assert.ok(
    sourceImports(adapter.path, adapter.content).some(
      ({ name }) => name === './field-parts.text-edit',
    ),
  );
  const helper = field.files.find(({ path }) => path === 'field-parts.text-edit.ts');
  assert.equal(helper?.content, text('packages/vue/src/field-parts.text-edit.ts'));
});

await test('Vue DatePicker installs both calendar adapters and uses the single Select recipe', () => {
  const picker = vue.items.find(({ name }) => name === 'date-picker');
  assert.ok(picker);
  assert.deepEqual(picker.files.map(({ path }) => path).sort(), [
    'date-picker.calendar.vue',
    'date-picker.model.ts',
    'date-picker.panel.vue',
    'date-picker.styles.ts',
    'date-picker.today.ts',
    'date-picker.vue',
  ]);
  assert.deepEqual(picker.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/button',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/select',
    '@dads-vue/style-presets',
  ]);
  assert.deepEqual(picker.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  const panel = picker.files.find(({ path }) => path === 'date-picker.panel.vue');
  const select = vue.items.find(({ name }) => name === 'select');
  const selectSource = select?.files.find(({ path }) => path === 'select.vue');
  assert.match(panel?.content ?? '', /import \{ selectStyles \} from '\.\/select\.vue'/);
  assert.match(selectSource?.content ?? '', /export \{ selectStyles \} from '\.\/select\.styles'/);
  assert.equal(
    vue.items.flatMap(({ files }) => files).filter(({ path }) => path === 'select.styles.ts')
      .length,
    1,
  );
});

await test('the adapters install identical editable recipes and models', () => {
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
      const expected = text(
        `packages/${name.endsWith('.model.ts') ? 'core' : 'styles'}/src/${name}`,
      ).replaceAll("from '@dads-ui/styles/dads-cn'", "from './dads-cn'");
      for (const { items } of [react, vue])
        assert.equal(
          items.find((i) => i.name === id)?.files.find((f) => basename(f.path) === name)?.content,
          expected,
        );
    }
  }
});

await test('Vue MegaMenu installs its public parts with the SDK bindings and the theme', () => {
  const menu = vue.items.find(({ name }) => name === 'mega-menu');
  assert.ok(menu);
  assert.deepEqual(menu.files.map(({ path }) => path).sort(), [
    'mega-menu.direct-link.vue',
    'mega-menu.link.vue',
    'mega-menu.section.vue',
    'mega-menu.styles.ts',
    'mega-menu.vue',
  ]);
  assert.deepEqual(menu.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(menu.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
});

await test('Vue Switch installs its binary and mode sources with the shared field parts', () => {
  const item = vue.items.find(({ name }) => name === 'switch');
  assert.ok(item);
  assert.deepEqual(item.files.map(({ path }) => path).sort(), [
    'switch.mode-buttons.vue',
    'switch.mode.vue',
    'switch.styles.ts',
    'switch.vue',
  ]);
  assert.deepEqual(item.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(item.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
});

await test('the Vue Drawer installs its close part, native modal, and hamburger control', () => {
  const drawer = vue.items.find((i) => i.name === 'drawer');
  assert.ok(drawer);
  assert.deepEqual(drawer.files.map((file) => file.path).sort(), [
    'drawer.close.vue',
    'drawer.styles.ts',
    'drawer.vue',
  ]);
  assert.deepEqual(drawer.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/hamburger-menu-button',
    '@dads-vue/modal-dialog',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(drawer.dependencies, []);
});

await test('the Vue notification banner installs the status part and shared styles without an SDK binding', () => {
  const banner = vue.items.find((i) => i.name === 'notification-banner');
  assert.ok(banner);
  assert.deepEqual(banner.files.map((file) => file.path).sort(), [
    'notification-banner.model.ts',
    'notification-banner.status.vue',
    'notification-banner.styles.ts',
    'notification-banner.vue',
  ]);
  assert.deepEqual(banner.dependencies, []);
  assert.deepEqual(banner.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
  ]);
});

await test('the Vue carousel installs its sibling parts and Vue Disclosure with pinned tabs dependencies', () => {
  const carousel = vue.items.find((i) => i.name === 'carousel');
  assert.ok(carousel);
  assert.deepEqual(carousel.files.map((file) => file.path).sort(), [
    'carousel.model.ts',
    'carousel.page-button.vue',
    'carousel.slide-content.vue',
    'carousel.slide-image.vue',
    'carousel.slide-panel.vue',
    'carousel.styles.ts',
    'carousel.vue',
  ]);
  assert.deepEqual(carousel.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(carousel.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/disclosure',
    '@dads-vue/style-presets',
  ]);
});

await test('Vue step navigation installs its badge without interactive SDK dependencies', () => {
  const item = vue.items.find((i) => i.name === 'step-navigation');
  assert.ok(item);
  assert.deepEqual(item.files.map((file) => file.path).sort(), [
    'step-navigation.badge.vue',
    'step-navigation.model.ts',
    'step-navigation.styles.ts',
    'step-navigation.vue',
  ]);
  assert.deepEqual(item.dependencies, []);
  assert.deepEqual(item.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
});

await test('the Vue horizontal menu installs its local recipe and pinned SDK dependencies', () => {
  const menu = vue.items.find((i) => i.name === 'horizontal-menu');
  assert.ok(menu);
  assert.deepEqual(menu.files.map((file) => file.path).sort(), [
    'horizontal-menu.styles.ts',
    'horizontal-menu.vue',
  ]);
  const component = menu.files.find((file) => file.path === 'horizontal-menu.vue');
  assert.ok(component);
  assert.ok(
    sourceImports(component.path, component.content).some(
      (dep) => dep.name === './horizontal-menu.styles',
    ),
  );
  assert.deepEqual(menu.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(menu.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
  ]);
});

await test('the Vue MobileMenu installs both navigation parts and composes the Drawer and MenuList', () => {
  const menu = vue.items.find((i) => i.name === 'mobile-menu');
  assert.ok(menu);
  assert.deepEqual(menu.files.map((file) => file.path).sort(), [
    'mobile-menu.link.vue',
    'mobile-menu.model.ts',
    'mobile-menu.navigation.vue',
    'mobile-menu.styles.ts',
    'mobile-menu.vue',
  ]);
  assert.deepEqual(menu.registryDependencies, [
    '@dads-vue/dads-theme',
    '@dads-vue/drawer',
    '@dads-vue/hamburger-menu-button',
    '@dads-vue/menu-list',
  ]);
  assert.deepEqual(menu.dependencies, []);
});

await test('the Vue tab installs both panel modes, the shared model and its pinned SDK dependencies', () => {
  const tab = vue.items.find((i) => i.name === 'tab');
  assert.ok(tab);
  assert.deepEqual(tab.files.map((file) => file.path).sort(), [
    'tab.application.vue',
    'tab.model.ts',
    'tab.service.vue',
    'tab.styles.ts',
    'tab.vue',
  ]);
  assert.deepEqual(tab.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(tab.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
  ]);
});

await test('the Vue image slider installs its wrapper and depends on Vue Carousel without copying it', () => {
  const slider = vue.items.find((i) => i.name === 'image-slider');
  assert.ok(slider);
  assert.deepEqual(
    slider.files.map((file) => file.path),
    ['image-slider.vue'],
  );
  assert.deepEqual(slider.dependencies, []);
  assert.deepEqual(slider.registryDependencies, [
    '@dads-vue/carousel',
    '@dads-vue/dads-theme',
    '@dads-vue/typed-attrs',
  ]);
  const [wrapper] = slider.files;
  assert.ok(wrapper);
  assert.match(wrapper.content, /import Carousel from ['"]\.\/carousel\.vue['"]/);
});

await test('the Vue table installs its scroll and sort parts with pinned dependencies', () => {
  const table = vue.items.find((i) => i.name === 'table');
  assert.ok(table);
  assert.deepEqual(table.files.map((file) => file.path).sort(), [
    'table.scroll.vue',
    'table.sort-header.vue',
    'table.styles.ts',
    'table.vue',
  ]);
  assert.deepEqual(table.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(table.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
});

await test('FileUpload installs portable models and adapter-local native helpers', () => {
  const vueUpload = vue.items.find((item) => item.name === 'file-upload');
  const reactUpload = react.items.find((item) => item.name === 'file-upload');
  assert.ok(vueUpload && reactUpload);
  assert.deepEqual(reactUpload.files.map(({ path }) => path).sort(), [
    'packages/core/src/file-upload.drop-model.ts',
    'packages/core/src/file-upload.model.ts',
    'packages/react/src/file-upload.drop.ts',
    'packages/react/src/file-upload.files.ts',
    'packages/react/src/file-upload.tsx',
    'packages/styles/src/file-upload.styles.ts',
  ]);
  assert.deepEqual(vueUpload.files.map(({ path }) => path).sort(), [
    'file-upload.drop-model.ts',
    'file-upload.files.ts',
    'file-upload.model.ts',
    'file-upload.styles.ts',
    'file-upload.vue',
  ]);
  assert.equal(existsSync('packages/core/src/file-upload.drop-events.ts'), false);
  assert.equal(existsSync('packages/core/src/file-upload.files.ts'), false);
  for (const path of [
    'packages/core/src/file-upload.drop-model.ts',
    'packages/core/src/file-upload.model.ts',
    'packages/styles/src/file-upload.styles.ts',
  ]) {
    const content = text(path).replaceAll("from '@dads-ui/styles/dads-cn'", "from './dads-cn'");
    assert.equal(reactUpload.files.find((file) => file.path === path)?.content, content);
    assert.equal(vueUpload.files.find((file) => file.path === basename(path))?.content, content);
    assert.doesNotMatch(
      content,
      /\b(?:Document|HTMLElement|HTMLInputElement|DragEvent|DataTransfer|FileList|ownerDocument|defaultView|addEventListener|removeEventListener|setTimeout|clearTimeout)\b|\.focus\(|\.files\s*=/,
    );
  }
  for (const [framework, upload, component, listener] of [
    ['react', reactUpload, 'file-upload.tsx', 'file-upload.drop.ts'],
    ['vue', vueUpload, 'file-upload.vue', 'file-upload.vue'],
  ] as const) {
    const nativeFiles = upload.files.find((file) => basename(file.path) === 'file-upload.files.ts');
    assert.ok(nativeFiles);
    assert.equal(
      nativeFiles.content,
      text(`packages/${framework}/src/file-upload.files.ts`).replace(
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
  assert.deepEqual(upload.registryDependencies, [
    '@dads-vue/button',
    '@dads-vue/checkbox',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(button.files.map(({ path }) => path).sort(), [
    'button.classes.ts',
    'button.link.vue',
    'button.styles.ts',
    'button.vue',
  ]);
  for (const [item, path] of [
    [upload, 'file-upload.vue'],
    [button, 'button.vue'],
  ] as const) {
    const file = item.files.find((file) => file.path === path);
    assert.ok(
      file && sourceImports(path, file.content).some(({ name }) => name === './button.classes'),
    );
  }
});

await test('Vue progress-indicator installs its graphic and uses the existing theme and notices', () => {
  const item = vue.items.find((item) => item.name === 'progress-indicator');
  assert.ok(item);
  assert.deepEqual(item.files.map((file) => basename(file.path)).sort(), [
    'progress-indicator.graphic.vue',
    'progress-indicator.model.ts',
    'progress-indicator.styles.ts',
    'progress-indicator.vue',
  ]);
  assert.equal(
    item.files.find((file) => basename(file.path) === 'progress-indicator.graphic.vue')?.content,
    text('packages/vue/src/progress-indicator.graphic.vue')
      .replace('@dads-ui/styles/progress-indicator', './progress-indicator.styles')
      .replaceAll("from '@dads-ui/styles/dads-cn'", "from './dads-cn'"),
  );
  assert.deepEqual(item.registryDependencies, [
    `@${vue.index.name}/dads-cn`,
    `@${vue.index.name}/dads-theme`,
    `@${vue.index.name}/style-presets`,
  ]);
});

await test('the Vue table-control installs all parts and its pinned pagination dependencies', () => {
  const control = vue.items.find((i) => i.name === 'table-control');
  assert.ok(control);
  assert.deepEqual(control.files.map((file) => file.path).sort(), [
    'table-control.model.ts',
    'table-control.page-size.vue',
    'table-control.pagination.vue',
    'table-control.search.vue',
    'table-control.styles.ts',
    'table-control.vue',
  ]);
  assert.deepEqual(control.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(control.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
});

await test('the Vue menu-list-box installs its item part, menu list, and pinned SDK dependencies', () => {
  const box = vue.items.find((i) => i.name === 'menu-list-box');
  assert.ok(box);
  assert.deepEqual(box.files.map((file) => file.path).sort(), [
    'menu-list-box.item.vue',
    'menu-list-box.styles.ts',
    'menu-list-box.vue',
  ]);
  assert.deepEqual(box.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/menu-list',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
  assert.deepEqual(box.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
});

await test('the Vue language selector installs its Vue source, focus model and pinned SDK dependencies', () => {
  const languageSelector = vue.items.find((i) => i.name === 'language-selector');
  assert.ok(languageSelector);
  assert.deepEqual(languageSelector.files.map((file) => file.path).sort(), [
    'language-selector.model.ts',
    'language-selector.styles.ts',
    'language-selector.vue',
  ]);
  assert.deepEqual(languageSelector.dependencies, [
    `@ui-sdk/core@${vuePackage.dependencies['@ui-sdk/core']}`,
    `@ui-sdk/vue@${vuePackage.dependencies['@ui-sdk/vue']}`,
  ]);
  assert.deepEqual(languageSelector.registryDependencies, [
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/style-presets',
  ]);
});

await test('the Vue textarea installs its counter and shared field helper without an SDK dependency', () => {
  const textarea = vue.items.find((i) => i.name === 'textarea');
  const field = vue.items.find((i) => i.name === 'field-parts');
  assert.ok(textarea && field);
  assert.ok(field.files.some(({ path }) => path === 'field-parts.reset.ts'));
  assert.deepEqual(textarea.files.map((file) => file.path).sort(), [
    'textarea.counter.vue',
    'textarea.model.ts',
    'textarea.styles.ts',
    'textarea.vue',
  ]);
  assert.deepEqual(textarea.dependencies, []);
  assert.deepEqual(textarea.registryDependencies, [
    '@dads-vue/aria-disabled',
    '@dads-vue/dads-cn',
    '@dads-vue/dads-theme',
    '@dads-vue/field-parts',
    '@dads-vue/style-presets',
    '@dads-vue/typed-attrs',
  ]);
});

await test('both committed stylesheets reproduce the token definitions and keep live alias references', () => {
  const css = text('packages/tokens/variables.css');
  assert.equal(variablesCss, css);
  assert.equal(tailwindCss, text('packages/styles/tailwind.css'));
  assert.doesNotMatch(tailwindCss, /\*: initial/);
  const installedTheme = [react, vue].flatMap(({ items }) =>
    items.filter((item) => item.name === 'dads-theme'),
  );
  for (const item of installedTheme) {
    assert.doesNotMatch(item.files.map((file) => file.content).join('\n'), /\*: initial/);
    assert.equal(
      Object.keys(item.cssVars?.theme ?? {}).some((key) => key.includes('*')),
      false,
    );
  }
  assert.deepEqual(
    [...css.matchAll(/--[\w-]+:/g)].map((match) => match[0].slice(2, -1)).sort(),
    Object.keys(tokens).sort(),
  );
  assert.ok(css.includes('--color-key-900: var(--color-primitive-blue-900);'));
  assert.throws(() => tokenVariables({ a: { value: '{unknown}' } }), /a -> unknown/);
  assert.throws(() => tokenVariables({ a: { value: '{b}' }, b: { value: '{a}' } }), /a -> b -> a/);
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
  for (const layer of ['tokens', 'core', 'styles'])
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
      'packages/tokens/variables.css',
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
      assert.doesNotMatch(await Bun.file('variables.css').text(), /@import/);
      for (const name of ['react', 'vue']) assert.throws(() => require.resolve(name));
    `,
      ],
      { cwd: dir },
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
