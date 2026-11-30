import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const fixture = 'tests/fixtures/vue-types/CheckboxModelTypes.vue';

// The fixture holds usages vue-tsc must reject, so it stays out of `nr check`.
function rejectedLabels() {
  const { stdout, status } = spawnSync(
    'packages/vue/node_modules/.bin/vue-tsc',
    ['--noEmit', '-p', 'tests/fixtures/vue-types/tsconfig.json'],
    { encoding: 'utf8' },
  );
  assert.notEqual(status, null);
  const lines = readFileSync(fixture, 'utf8').split('\n');
  const labels = new Set<string>();
  for (const [, file, line] of stdout.matchAll(/^(.+?)\((\d+),\d+\): error TS\d+/gm)) {
    assert.equal(file, fixture, stdout);
    let start = Number(line) - 1;
    while (start > 0 && !lines[start]?.includes('<Checkbox')) start--;
    const element = lines.slice(start, start + 6).join('\n');
    const label = /label="([^"]+)"/.exec(element)?.[1];
    assert.ok(label, `no Checkbox label near line ${line}`);
    labels.add(label);
  }
  return [...labels].sort();
}

await test(
  'Checkbox v-model types reject values the native checkbox would write',
  { timeout: 60_000 },
  () => {
    assert.deepEqual(
      rejectedLabels(),
      [
        'Invalid Set value',
        'Invalid boolean model',
        'Invalid string model',
        'Missing value',
        'Optional delivery',
        'Optional topic',
        'Tuple',
        'Unset collection',
      ].sort(),
    );
  },
);
