import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tablePaginationStatus } from '../../packages/core/src/table-control.model';

await test('table pagination displays zero only for an empty result, without changing the page model', () => {
  assert.equal(tablePaginationStatus(1, 0), '0 / 0');
  assert.equal(tablePaginationStatus(3, 0), '0 / 0');
  assert.equal(tablePaginationStatus(1, 1), '1 / 1');
  assert.equal(tablePaginationStatus(1234, 5678), '1234 / 5678');
});
