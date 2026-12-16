import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const tracked = (...patterns: string[]) =>
  execFileSync('git', ['ls-files', ...patterns], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);

// These two configs need skipLibCheck for third-party declarations (see their comments).
const skipLibCheckAllowed = new Set(['apps/docs/tsconfig.json', 'packages/cli/tsconfig.json']);
const strictFlags = ['strict', 'exactOptionalPropertyTypes', 'noUncheckedIndexedAccess'] as const;

function record(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === 'object' && value !== null && !Array.isArray(value));
  return Object.fromEntries(Object.entries(value));
}

const readJson = (path: string) =>
  record(JSON.parse(readFileSync(path, 'utf8').replace(/^\s*\/\/.*$/gmu, '')));

await test('tsconfigs keep the strict flags and the lint keeps denying warnings', () => {
  for (const path of tracked('*tsconfig*.json')) {
    const config = readJson(path);
    const options = record(config['compilerOptions'] ?? {});
    for (const flag of strictFlags) {
      if ('extends' in config) assert.notEqual(options[flag], false, `${path}: ${flag}`);
      else assert.equal(options[flag], true, `${path}: ${flag}`);
    }
    assert.ok(
      !('skipLibCheck' in options) || skipLibCheckAllowed.has(path),
      `${path}: skipLibCheck`,
    );
  }
  assert.match(String(record(readJson('package.json')['scripts'])['lint']), /--deny-warnings/);
});
