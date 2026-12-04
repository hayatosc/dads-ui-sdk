import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cn } from '../../apps/docs/src/lib/catalogue-cn';

await test('catalogue font tokens merge only within their CSS property', () => {
  assert.equal(cn('font-catalogue-display', 'font-normal'), 'font-normal');
  assert.equal(cn('font-normal', 'font-catalogue-display'), 'font-catalogue-display');
  assert.equal(
    cn('font-catalogue-display', 'font-catalogue-mono'),
    'font-catalogue-display font-catalogue-mono',
  );
  assert.equal(
    cn('font-catalogue-mono', 'font-catalogue-display'),
    'font-catalogue-mono font-catalogue-display',
  );
  assert.equal(cn('font-catalogue-mono', 'font-catalogue-mark'), 'font-catalogue-mark');
  assert.equal(cn('font-catalogue-mark', 'font-mono'), 'font-mono');
});

await test('the catalogue focus shadow merges with shadow utilities only in the same state', () => {
  assert.equal(
    cn('focus-visible:shadow-catalogue-focus', 'focus-visible:shadow-none'),
    'focus-visible:shadow-none',
  );
  assert.equal(
    cn('focus-visible:shadow-none', 'focus-visible:shadow-catalogue-focus'),
    'focus-visible:shadow-catalogue-focus',
  );
  assert.equal(
    cn('focus-visible:shadow-catalogue-focus', 'shadow-none'),
    'focus-visible:shadow-catalogue-focus shadow-none',
  );
});
