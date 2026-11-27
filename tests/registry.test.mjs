import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { buildRegistry } from '../scripts/build-registry.mjs';
import { catalog } from '../scripts/inventory.mjs';
import { registryServer } from '../scripts/serve-registry.mjs';

const buildInto = (dir, ...args) => promisify(execFile)(process.execPath, ['scripts/build-registry.mjs', '--out', dir, ...args]);

await test('all DADS contracts are installable, source-owned and independently exercisable', async () => {
  const { items, index } = await buildRegistry();
  const ui = items.filter(item => item.type === 'registry:ui');
  assert.deepEqual(new Set(ui.map(item => item.name)), new Set(catalog.components.map(c => c.id)));
  const stylesheets = items.flatMap(item => item.files.filter(file => file.path.endsWith('.css')).map(file => [item.name, file.path]));
  assert.deepEqual(stylesheets, [['dads-theme', 'core/dads-theme.css']], 'Component styling belongs in the installed Tailwind TSX');
  const names = new Set(items.map(item => item.name));
  assert.equal(index.items.length, names.size);
  for (const item of items) for (const ref of item.registryDependencies) assert.ok(names.has(ref.replace(/^@dads\//, '')), ref);
  const componentSpecs = await readdir('tests/components');
  const e2eSpecs = await readdir('tests/browser');
  for (const { name, files } of ui) {
    const source = files.find(f => f.path === `registry/react/${name}.tsx`);
    assert.ok(source && source.content.length > 200 && /export /.test(source.content), name);
    const example = await readFile(`examples/${name}.tsx`, 'utf8');
    assert.ok(example.includes('export default') && example.includes(`../registry/react/${name}`), name);
    assert.ok(componentSpecs.includes(`${name}.test.tsx`) || e2eSpecs.includes(`${name}.spec.ts`), `No browser spec for ${name}`);
  }
});

await test('a standalone absolute URL build includes a complete transitive dependency graph', async () => {
  const { items } = await buildRegistry({ only: 'button', base: 'http://127.0.0.1:4321/r' });
  assert.deepEqual(items.map(item => item.name), ['button', 'dads-theme', 'notices']);
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.deepEqual(items[0].dependencies, [`cn@${manifest.dependencies.cn}`]);
  assert.deepEqual(items[0].registryDependencies, ['http://127.0.0.1:4321/r/dads-theme.json']);
  assert.deepEqual(items[1].registryDependencies, ['http://127.0.0.1:4321/r/notices.json']);
  const theme = items[1].cssVars.theme;
  assert.equal(theme['color-dads-key-900'], 'var(--color-key-900)');
  assert.equal(theme['font-dads'], 'var(--font-family-sans)');
});

await test('a button-only rebuild withdraws old registry URLs without removing unrelated files', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'dads-registry-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const server = registryServer(dir);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/r`;
  const item = name => fetch(`${base}/${name}.json`);
  const buttonBuild = () => buildInto(dir, '--item', 'button', '--base', base);
  await buttonBuild();
  const freshIndex = await (await item('registry')).json();
  assert.deepEqual(freshIndex.items.map(entry => entry.name), ['button', 'dads-theme', 'notices']);
  for (const { name } of freshIndex.items) assert.equal((await item(name)).status, 200);
  assert.equal((await item('agent-bridge')).status, 404);
  await buildInto(dir);
  assert.equal((await item('agent-bridge')).status, 200);
  assert.deepEqual((await (await item('button')).json()).registryDependencies, ['@dads/dads-theme']);
  await writeFile(join(dir, 'unrelated.json'), 'keep me');
  await buttonBuild();
  assert.deepEqual(await (await item('registry')).json(), freshIndex);
  assert.deepEqual((await (await item('button')).json()).registryDependencies, [`${base}/dads-theme.json`]);
  assert.equal((await item('agent-bridge')).status, 404);
  assert.equal(await readFile(join(dir, 'unrelated.json'), 'utf8'), 'keep me');
});

await test('cleanup rejects item names that are not safe output basenames', async t => {
  const work = await mkdtemp(join(tmpdir(), 'dads-registry-'));
  t.after(() => rm(work, { recursive: true, force: true }));
  const dir = join(work, 'out');
  await buildInto(dir, '--item', 'button');
  const path = join(dir, 'registry.json');
  const index = JSON.parse(await readFile(path, 'utf8'));
  index.items[0].name = '../outside';
  await writeFile(path, JSON.stringify(index));
  await writeFile(join(work, 'outside.json'), 'keep me');
  await assert.rejects(buildInto(dir, '--item', 'button'), /Invalid previous registry item name/);
  assert.equal(await readFile(join(work, 'outside.json'), 'utf8'), 'keep me');
});
