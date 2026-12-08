import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const historical = [
  ['text-[var(--color-key-800)]', 'text-solid-gray-800'],
  ['text-(--color-key-800)', 'bg-key-800'],
  ['bg-(--color-neutral-solid-gray-100)', 'bg-key-800'],
  ['[box-shadow:var(--elevation-2)]', 'shadow-2'],
  ['rounded-(--dads-radius-md)', 'rounded-4'],
] as const;

const allowed = [
  'bg-key-800',
  'text-solid-gray-800',
  'shadow-2',
  'shadow-3',
  'rounded-8',
  'rounded-[var(--border-radius-8)_0_0_var(--border-radius-8)]',
  'w-(--anchor-width)',
  'max-h-(--available-height)',
  'bg-black/10',
];

await test(
  'official utilities replace variable spellings that survived the token migration',
  // oxlint-vize's first run on CI exceeds node:test's 5s default, same as the other class probes.
  { timeout: 120_000 },
  () => {
    const directory = mkdtempSync(join(tmpdir(), 'dads-token-utilities-'));
    const broken = join(directory, 'broken.tsx');
    const kept = join(directory, 'kept.tsx');
    writeFileSync(
      broken,
      `export const probe = <div className="${historical.map(([name]) => name).join(' ')}" />;\n`,
    );
    writeFileSync(kept, `export const probe = <div className="${allowed.join(' ')}" />;\n`);
    try {
      const messages = restrictedMessages(broken);
      for (const [name, fix] of historical)
        assert.ok(
          messages.some((message) => message.includes(fix)),
          `${name} must name ${fix}. Got: ${messages.join(' | ')}`,
        );
      assert.deepEqual(restrictedMessages(kept), []);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  },
);

function restrictedMessages(file: string) {
  const result = spawnSync(
    './node_modules/.bin/oxlint-vize',
    ['-c', 'oxlint.config.ts', '-f', 'json', file],
    { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 },
  );
  if (result.status === 0) return [];
  assert.equal(result.status, 1, result.stderr);
  const parsed: unknown = JSON.parse(result.stdout);
  assert.ok(parsed && typeof parsed === 'object' && 'diagnostics' in parsed);
  assert.ok(Array.isArray(parsed.diagnostics));
  return parsed.diagnostics.flatMap((diagnostic: unknown) => {
    if (
      typeof diagnostic !== 'object' ||
      diagnostic === null ||
      !('message' in diagnostic) ||
      typeof diagnostic.message !== 'string' ||
      !('code' in diagnostic) ||
      typeof diagnostic.code !== 'string' ||
      !diagnostic.code.includes('no-restricted-classes')
    )
      return [];
    return [diagnostic.message];
  });
}
