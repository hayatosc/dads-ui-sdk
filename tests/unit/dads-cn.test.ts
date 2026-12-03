import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cn } from '@dads-ui/styles/dads-cn';

const focusHalo = [
  'dads-focus-halo',
  'dads-focus-halo-fixed',
  'dads-focus-halo-inset',
  'dads-focus-halo-inset-white',
  'dads-focus-halo-inset-wide',
  'dads-focus-halo-inset-6',
] as const;

await test('shadow-none overrides every installed focus halo in the same variant', () => {
  for (const halo of focusHalo) {
    assert.equal(
      cn(`focus-visible:${halo}`, 'focus-visible:shadow-none'),
      'focus-visible:shadow-none',
    );
    assert.equal(cn(halo, 'shadow-none'), 'shadow-none');
  }
});

await test('list-none overrides the named list revert', () => {
  assert.equal(cn('dads-list-revert', 'list-none'), 'list-none');
});

await test('a focus halo and an unvarianted shadow do not cancel each other', () => {
  assert.equal(
    cn('focus-visible:dads-focus-halo', 'shadow-none'),
    'focus-visible:dads-focus-halo shadow-none',
  );
});
