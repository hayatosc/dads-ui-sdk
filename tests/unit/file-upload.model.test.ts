import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  defaultUploadMultiple,
  fileSizeLabel,
  formatBytes,
  localFiles,
  selectFiles,
  storedRows,
  uploadSelectionSummary,
} from '../../packages/core/src/file-upload.model';

await test('FileUpload derives its native multiple default and Japanese size labels', () => {
  assert.equal(defaultUploadMultiple(), false);
  assert.equal(defaultUploadMultiple(1), false);
  assert.equal(defaultUploadMultiple(2), true);
  assert.equal(fileSizeLabel(1024), '1KB（1,024バイト）');
  assert.equal(uploadSelectionSummary(0, 0), '');
  assert.equal(uploadSelectionSummary(2, 1024), '選択中：2個、1KB（1,024バイト）');
});

await test('FileUpload selection appends or replaces rows without mutating inputs or submitting stored IDs as files', () => {
  const stored = storedRows([{ id: 'stored-id', name: 'stored.pdf', size: 1 }]);
  const first = new File(['one'], 'first.pdf');
  const second = new File(['two'], 'second.pdf');
  const incoming = [first, second];
  const appended = selectFiles(stored, incoming, true, 2);
  assert.deepEqual(
    appended.rows.map(({ key }) => key),
    ['stored-0', 'local-3', 'local-4'],
  );
  assert.deepEqual(localFiles(appended.rows), [first, second]);
  assert.equal(appended.serial, 4);
  const replaced = selectFiles(appended.rows, incoming, false, appended.serial);
  assert.deepEqual(replaced.rows, [{ key: 'local-5', source: 'local', file: first }]);
  assert.equal(replaced.serial, 5);
  assert.equal(stored.length, 1);
  assert.deepEqual(incoming, [first, second]);
});

await test('a size that rounds up to the next unit is shown in that unit', () => {
  assert.equal(formatBytes(1023), '1,023B');
  assert.equal(formatBytes(1048575), '1MB');
  assert.equal(formatBytes(1073741823), '1GB');
  assert.equal(formatBytes(1536), '1.5KB');
});
