import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const slop =
  'bg-indigo-500 dark:bg-dads-white transition-all w-[13px] ml-2 left-0 rounded-r-none flex flex';

function outputOf(command: string, args: string[]) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

await test('Tailwind probes fail in script and Vue templates', { timeout: 60_000 }, () => {
  const directory = mkdtempSync(join(tmpdir(), 'dads-tailwind-probe-'));
  const script = join(directory, 'probe.tsx');
  const template = join(directory, 'probe.vue');
  writeFileSync(script, `export function Probe() {\n  return <div className="${slop}" />;\n}\n`);
  writeFileSync(
    template,
    `<script setup lang="ts">\nconst probe = '${slop}';\n</script>\n<template>\n  <div class="${slop}" />\n</template>\n`,
  );
  try {
    const scriptLint = outputOf('./node_modules/.bin/oxlint', ['-c', '.oxlintrc.json', script]);
    const templateLint = outputOf('bun', ['scripts/lint-vue-classes.ts', template]);
    assert.notEqual(scriptLint.status, 0);
    assert.notEqual(templateLint.status, 0);
    assert.ok(templateLint.output.split('bg-indigo-500').length >= 3);
    for (const lint of [scriptLint, templateLint]) {
      for (const token of [
        'bg-indigo-500',
        'dark:',
        'transition-all',
        'w-[13px]',
        'ml-2',
        'left-0',
        'rounded-r-none',
        'Duplicate classname: "flex"',
      ]) {
        assert.ok(lint.output.includes(token), `${token} missing`);
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
