import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  alternateTabStep,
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

await test('alternate-axis steps use key, orientation and text direction', () => {
  const acceptsEvent: KeyboardEvent extends Parameters<typeof alternateTabStep>[0] ? true : false =
    false;
  assert.equal(acceptsEvent, false);
  assert.equal(alternateTabStep('ArrowDown', false, false), 1);
  assert.equal(alternateTabStep('ArrowDown', true, false), undefined);
  assert.equal(alternateTabStep('ArrowLeft', true, false), -1);
  assert.equal(alternateTabStep('ArrowLeft', true, true), 1);
});

await test('without looping the alternate index can be out of bounds', () => {
  assert.equal(alternateTabIndex(0, -1, 3, false), -1);
  assert.equal(alternateTabIndex(2, 1, 3, false), 3);
  assert.equal(alternateTabIndex(0, -1, 3, true), 2);
  assert.equal(alternateTabIndex(2, 1, 3, true), 0);
});
