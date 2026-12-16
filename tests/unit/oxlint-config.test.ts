import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import {
  componentRestrictions,
  foundationsRestrictions,
  restrictions,
} from '@dads-ui/oxlint-config';

await test(
  'an app extending @dads-ui/oxlint-config gets Foundations rules outside its DADS components and the DADS type inside them',
  { timeout: 120_000 },
  () => {
    // Inside the workspace so that the app resolves tailwindcss and the config package.
    const app = resolve(mkdtempSync(join('tests', 'oxlint-consumer-')));
    try {
      mkdirSync(join(app, 'src/components/dads/badge'), { recursive: true });
      writeFileSync(
        join(app, 'src/app.css'),
        "@import '../../../scripts/tailwind/installed.css';\n",
      );
      writeFileSync(
        join(app, 'oxlint.config.ts'),
        `import dads from '@dads-ui/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [dads({ entryPoint: 'src/app.css', components: 'src/components/dads' })],
});
`,
      );
      const markup = 'text-[0.6875rem] text-key-900';
      writeFileSync(
        join(app, 'src/components/dads/badge/badge.tsx'),
        `export const Badge = () => <span className="${markup}" />;\n`,
      );
      // Tailwind's own type scale follows the app theme, so only components must avoid it.
      const appType = 'text-base font-bold';
      writeFileSync(
        join(app, 'src/components/dads/badge/label.tsx'),
        `export const Label = () => <span className="text-base leading-none font-bold tracking-[0.02em]" />;\n`,
      );
      writeFileSync(
        join(app, 'src/page.tsx'),
        `export const Page = () => (
  <p className="${markup}">
    <b className="${appType}" />
  </p>
);\n`,
      );
      writeFileSync(
        join(app, 'src/Notice.vue'),
        `<script setup lang="ts">\nconst noticeClass = 'bg-indigo-500 text-xs';\n</script>\n<template><p :class="noticeClass" /></template>\n`,
      );

      const result = spawnSync(
        resolve('node_modules/.bin/oxlint'),
        ['-c', 'oxlint.config.ts', '-f', 'json'],
        { cwd: app, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 },
      );
      if (result.error) throw result.error;
      assert.equal(result.stderr, '');
      const parsed: unknown = JSON.parse(result.stdout);
      assert.ok(parsed && typeof parsed === 'object' && 'diagnostics' in parsed);
      assert.ok(Array.isArray(parsed.diagnostics));
      const found = parsed.diagnostics.map((diagnostic: unknown) => {
        assert.ok(diagnostic && typeof diagnostic === 'object');
        assert.ok('filename' in diagnostic && typeof diagnostic.filename === 'string');
        assert.ok('code' in diagnostic && typeof diagnostic.code === 'string');
        return `${diagnostic.filename} ${diagnostic.code}`;
      });
      assert.deepEqual(found.sort(), [
        'src/Notice.vue better-tailwindcss(no-restricted-classes)',
        'src/Notice.vue better-tailwindcss(no-restricted-classes)',
        ...Array(4).fill(
          'src/components/dads/badge/label.tsx better-tailwindcss(no-restricted-classes)',
        ),
        'src/page.tsx better-tailwindcss(no-restricted-classes)',
      ]);
    } finally {
      rmSync(app, { recursive: true, force: true });
    }
  },
);

await test('class restrictions match any letter case without (?i:) groups', () => {
  // Node 24 compiles `(?i:…)` but then misses `#FFF`; Bun and Node 26 hide the bug.
  for (const list of [restrictions, componentRestrictions, foundationsRestrictions])
    for (const { pattern } of list) assert.ok(!pattern.includes('(?i:'), pattern);
  const restricted = (name: string) =>
    restrictions.some(({ pattern }) => new RegExp(pattern).test(name));
  for (const name of [
    'bg-[#FFF]',
    'bg-[#AbCdEf]',
    'text-[Red]',
    '[Transition:all]',
    'transition-[ALL]',
    '[Font-Weight:700]',
  ])
    assert.ok(restricted(name), name);
  assert.ok(!restricted('bg-key-900'));
  assert.ok(!restricted('[font-family:inherit]'));
});

await test('the published config accepts any compatible oxlint and Tailwind 4', () => {
  // npm refuses to install next to a different patch release when a peer is pinned exactly.
  const manifest: unknown = JSON.parse(readFileSync('packages/oxlint-config/package.json', 'utf8'));
  assert.ok(typeof manifest === 'object' && manifest !== null && 'peerDependencies' in manifest);
  const peers = manifest.peerDependencies;
  assert.ok(typeof peers === 'object' && peers !== null);
  for (const [name, range] of Object.entries(peers)) {
    assert.match(String(range), /^\^\d/, name);
  }
  assert.ok('tailwindcss' in peers && String(peers.tailwindcss).startsWith('^4.'));
});

await test('the palette and color-variable rules cover every Tailwind color utility', () => {
  const restricted = (name: string) =>
    restrictions.some(({ pattern }) => new RegExp(pattern).test(name));
  for (const utility of ['ring-offset', 'inset-ring', 'drop-shadow', 'text-shadow']) {
    assert.ok(restricted(`${utility}-slate-500`), `${utility} palette`);
    assert.ok(restricted(`hover:${utility}-blue-950`), `${utility} 950`);
    assert.ok(restricted(`${utility}-(--color-key-900)`), `${utility} variable`);
    assert.ok(!restricted(`${utility}-key-900`), `${utility} DADS color`);
  }
});

await test('equivalent spellings of DADS sizes, line heights and elevations are restricted', () => {
  const message = (name: string) =>
    restrictions.find(({ pattern }) => new RegExp(pattern).test(name))?.message ?? '';
  for (const name of ['text-[.875rem]', 'text-[0.8750rem]', 'text-[1.0rem]', 'text-[01rem]/7'])
    assert.match(message(name), /text styles/u, name);
  for (const name of ['leading-[1.50]', 'leading-[1.0]', 'text-xs/[1.750]', 'leading-[01.2]'])
    assert.match(message(name), /line heights/u, name);
  for (const name of ['shadow-[var(--elevation-1)]', 'hover:shadow-(--elevation-3)'])
    assert.match(message(name), /elevation scale/u, name);
  for (const name of ['text-[0.9rem]', 'leading-[1.55]', 'leading-[11.2]', 'text-[10.875rem]'])
    assert.equal(message(name), '', name);
});
