import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// A Server Component cannot serialize a function onto a DOM element, so Next rejects
// such a module at prerender unless it is a client module.
await test('React modules that bind hooks or event handlers are client modules', () => {
  const files = globSync('packages/react/src/*/*.{ts,tsx}').filter(
    (file) => !/\.test\.tsx?$/.test(file),
  );
  assert.ok(files.length > 40);
  const missing = files.filter((file) => {
    const source = readFileSync(file, 'utf8');
    // A plain hook module runs inside whichever client component imports it.
    const hooks = file.endsWith('.tsx') && /\buse[A-Z]\w*\(/.test(source);
    const interactive = hooks || /\bon[A-Z]\w*=\{/.test(source);
    return interactive && !source.startsWith("'use client';");
  });
  assert.deepEqual(missing, []);
});
