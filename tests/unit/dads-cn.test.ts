import assert from 'node:assert/strict';
import { test } from 'node:test';
import { styles as carouselStyles } from '@dads-ui/styles/carousel';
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

await test('a focus halo and an unvarianted shadow do not cancel each other', () => {
  assert.equal(
    cn('focus-visible:dads-focus-halo', 'shadow-none'),
    'focus-visible:dads-focus-halo shadow-none',
  );
});

await test('font-[inherit] merges as a font family, not a weight', () => {
  assert.equal(cn('font-[inherit] text-oln-16B-100'), 'font-[inherit] text-oln-16B-100');
  assert.equal(cn('font-[inherit] font-700'), 'font-[inherit] font-700');
  // Split so the class linter does not flag the conflict this test is about.
  const family = 'font-sans';
  assert.equal(cn('font-[inherit]', family), family);
  assert.match(carouselStyles.number, /(?:^| )font-\[inherit\](?: |$)/u);
});
