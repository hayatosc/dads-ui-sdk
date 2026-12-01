import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  alternateTabEventStep,
  alternateTabIndex,
  firstEnabledTabValue,
  serviceTabValue,
} from '../../packages/core/src/tab.model';

await test('application tabs default to the first enabled value, or null', () => {
  const disabled = { value: 'a', disabled: true };
  assert.equal(firstEnabledTabValue([]), null);
  assert.equal(firstEnabledTabValue([disabled]), null);
  assert.equal(firstEnabledTabValue([disabled, { value: 'b' }, { value: 'c' }]), 'b');
});

await test('a service tab falls back only when its selection is absent', () => {
  const items = [{ value: 'a' }, { value: 'b' }];
  assert.equal(serviceTabValue(items, 'b'), 'b');
  assert.equal(serviceTabValue(items, 'removed'), 'a');
  assert.equal(serviceTabValue(items, undefined), 'a');
  assert.equal(serviceTabValue([], 'a'), undefined);
});

await test('alternate-axis steps preserve direction, native IME and modifier handling', () => {
  const event = {
    key: 'ArrowDown',
    defaultPrevented: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
  };
  const unused = () => assert.fail('direction must not be read');
  assert.equal(alternateTabEventStep(event, false, unused), 1);
  assert.equal(alternateTabEventStep(event, true, unused), undefined);
  const left = { ...event, key: 'ArrowLeft' };
  assert.equal(
    alternateTabEventStep(left, true, () => false),
    -1,
  );
  assert.equal(
    alternateTabEventStep(left, true, () => true),
    1,
  );
  assert.equal(alternateTabEventStep({ ...left, isComposing: true }, true, unused), undefined);
  assert.equal(
    alternateTabEventStep({ ...left, nativeEvent: { keyCode: 229 } }, true, unused),
    undefined,
  );
  for (const key of ['defaultPrevented', 'altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const)
    assert.equal(alternateTabEventStep({ ...left, [key]: true }, true, unused), undefined);
});

await test('without looping the alternate index can be out of bounds', () => {
  assert.equal(alternateTabIndex(0, -1, 3, false), -1);
  assert.equal(alternateTabIndex(2, 1, 3, false), 3);
  assert.equal(alternateTabIndex(0, -1, 3, true), 2);
  assert.equal(alternateTabIndex(2, 1, 3, true), 0);
});
