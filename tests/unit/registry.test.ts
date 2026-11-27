import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import StyleDictionary from 'style-dictionary';
import catalog from '../../packages/core/catalog.json';
import sources from '../../packages/core/sources.json';
import config from '../../packages/tokens/config.json';
import tokens from '../../packages/tokens/tokens.json';
import { buildRegistry, sourceImports } from '../../registry';

const text = (path: string) => readFileSync(path, 'utf8');
const ids = catalog.components.map(c => c.id).sort();
const react = buildRegistry('react');
const vue = buildRegistry('vue');

await test('each DADS guide has an installable React component, example and browser test', () => {
  assert.equal(catalog.version, '2.18.3');
  assert.equal(new Set(ids).size, 49);
  assert.deepEqual(Object.keys(sources.examples).sort(), ids);
  assert.deepEqual(catalog.components.filter(c => c.deprecated).map(c => c.id).sort(), ['bottom-navigation', 'scroll-top-button']);
  assert.deepEqual(react.items.filter(i => i.type === 'registry:ui').map(i => i.name), ids);
  assert.deepEqual(vue.items.filter(i => i.type === 'registry:ui').map(i => i.name), ['button', 'combobox']);
  for (const { id, behavior, verify } of catalog.components) {
    assert.ok(behavior.length > 20 && verify.length > 1, id);
    assert.ok(text(`examples/${id}.tsx`).includes(`@dads-ui/react/${id}`));
    assert.ok(existsSync(`tests/browser/${id}.spec.ts`) || existsSync(`tests/components/${id}.test.tsx`), id);
  }
});

await test('both registries install complete, acyclic graphs with the theme and verbatim licenses', () => {
  for (const { index, items } of [react, vue]) {
    const named = new Map(items.map(i => [`@${index.name}/${i.name}`, i]));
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
    assert.deepEqual(named.get(`@${index.name}/button`)?.dependencies, ['cn@0.5.2']);
    assert.deepEqual(named.get(`@${index.name}/button`)?.registryDependencies, [`@${index.name}/dads-theme`]);
    assert.deepEqual(named.get(`@${index.name}/dads-theme`)?.registryDependencies, [`@${index.name}/notices`]);
    const legal = named.get(`@${index.name}/notices`)?.files.map(f => f.content).join('\n');
    for (const name of readdirSync('licenses')) assert.ok(legal?.includes(text(`licenses/${name}`)), name);
  }
  assert.equal(react.items.find(i => i.name === 'dads-theme')?.cssVars?.theme['color-dads-key-900'], 'var(--color-key-900)');
});

await test('the adapters install identical editable recipes and models', () => {
  for (const [id, siblings] of Object.entries({ button: ['button.styles.ts'], combobox: ['combobox.styles.ts', 'combobox.model.ts'] })) {
    for (const name of siblings) {
      const expected = text(`packages/${name.endsWith('.model.ts') ? 'core' : 'styles'}/src/${name}`);
      for (const { items } of [react, vue]) assert.equal(items.find(i => i.name === id)?.files.find(f => basename(f.path) === name)?.content, expected);
    }
  }
});

await test('committed CSS reproduces all named tokens and keeps alias references', async () => {
  const [result] = await new StyleDictionary(config).formatPlatform('css');
  const css = text('packages/tokens/variables.css');
  assert.equal(result?.output, css);
  assert.deepEqual([...css.matchAll(/--[\w-]+:/g)].map(match => match[0].slice(2, -1)).sort(), Object.keys(tokens).sort());
  assert.ok(css.includes('--color-key-900: var(--color-primitive-blue-900);'));
});

await test('shared layers do not depend on rendering frameworks', () => {
  for (const layer of ['core', 'styles']) {
    const dir = `packages/${layer}/src`;
    for (const name of readdirSync(dir)) for (const dep of sourceImports(name, text(`${dir}/${name}`))) {
      assert.match(dep.name, layer === 'core' ? /^(?:\.\/|@ui-sdk\/core(?:\/|$))/ : /^(?:\.\/|cn$)/);
    }
  }
  for (const layer of ['tokens', 'core', 'styles']) assert.doesNotMatch(text(`packages/${layer}/package.json`), /"(?:react(?:-dom)?|vue|@(?:ui-sdk|dads-ui)\/(?:react|vue))"/);
});

await test('an independent app can read the contracts, standalone CSS and selection model without React or Vue', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dads-core-'));
  try {
    for (const path of ['packages/core/catalog.json', 'packages/tokens/variables.css', 'packages/core/src/combobox.model.ts']) cpSync(path, join(dir, basename(path)));
    execFileSync(process.execPath, ['--no-install', '-e', `
      import assert from 'node:assert/strict';
      import catalog from './catalog.json';
      import { listedValue } from './combobox.model.ts';
      assert.equal(catalog.components.length, 49);
      assert.equal(listedValue('other', ['Japan']), null);
      assert.doesNotMatch(await Bun.file('variables.css').text(), /@import/);
      for (const name of ['react', 'vue']) assert.throws(() => require.resolve(name));
    `], { cwd: dir });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
