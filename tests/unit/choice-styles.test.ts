import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkboxClasses } from '../../packages/styles/src/checkbox.styles';
import { radioClasses } from '../../packages/styles/src/radio.styles';

await test('only checkboxes get indeterminate styling', () => {
  for (const size of ['sm', 'md', 'lg'] as const) {
    for (const invalid of [false, true]) {
      assert.match(checkboxClasses(size, invalid).input, /\bindeterminate:/u);
      assert.doesNotMatch(radioClasses(size, invalid).input, /\bindeterminate:/u);
    }
  }
});

await test('choice validity keeps its palette and allows caller color overrides', () => {
  for (const recipe of [checkboxClasses, radioClasses]) {
    const valid = recipe('md', false).input.split(' ');
    assert.ok(valid.includes('dads-enabled-hover:border-black'));
    assert.ok(!valid.includes('dads-enabled-hover:border-red-1000'));
    const invalid = recipe('md', true, 'border-blue-900').input.split(' ');
    assert.ok(invalid.includes('dads-enabled-hover:border-red-1000'));
    assert.ok(invalid.includes('border-blue-900'));
    assert.ok(!invalid.includes('border-error-1'));
  }
});
