import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { catalog, inventoryMarkdown, sources } from '../scripts/inventory.mjs';

await test('inventory and snapshots cover exactly 49 unique canonical guide entries', async () => {
  const ids = catalog.components.map(c => c.id);
  assert.equal(catalog.version, '2.18.3');
  assert.equal(ids.length, 49);
  assert.equal(new Set(ids).size, 49);
  assert.deepEqual(new Set(Object.keys(sources.examples)), new Set(ids));
  assert.deepEqual(catalog.components.filter(c => c.deprecated).map(c => c.id).sort(), ['bottom-navigation', 'scroll-top-button']);
  for (const { id, group, behavior, verify } of catalog.components) {
    assert.match(id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(['display', 'forms', 'interaction'].includes(group) && behavior.length > 20 && verify.length > 1, id);
    for (const key of ['react', 'html']) assert.ok(Object.hasOwn(sources.examples[id], key), `${id} ${key}`);
  }
  assert.equal(await readFile('docs/inventory.md', 'utf8'), inventoryMarkdown());
});

await test('a separate application without node_modules or React can consume the complete core', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'dads-core-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, 'assets'));
  await cp('core', join(dir, 'assets'), { recursive: true });
  await writeFile(join(dir, 'reader.mjs'), `import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import catalog from './assets/catalog.json' with {type:'json'};
assert.throws(() => import.meta.resolve('react'), {code:'ERR_MODULE_NOT_FOUND'});
const css = await readFile(new URL('./assets/dads-theme.css', import.meta.url), 'utf8');
assert.match(css, /--color-primitive-blue-900: #0017c1/);
assert.doesNotMatch(css, /@import/);
console.log(catalog.components.filter(c => c.verify.length && c.behavior).length, 'contracts and CSS loaded');`);
  assert.match(execFileSync(process.execPath, ['reader.mjs'], { cwd: dir, encoding: 'utf8' }), /49 contracts and CSS loaded/);
});
