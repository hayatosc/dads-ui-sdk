import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  claimFileDrop,
  fileDragAction,
  fileDropIntent,
  idleFileDrag,
  nextFileDrag,
  ownsFileDrop,
  releaseFileDrop,
} from '../../packages/core/src/file-upload.drop-model';

await test('FileUpload arbitrates exclusive ownership using opaque scopes', () => {
  const firstScope = {};
  const secondScope = {};
  const collapsed: string[] = [];
  const first = () => {
    collapsed.push('first');
    releaseFileDrop(firstScope, first);
  };
  const second = () => {
    collapsed.push('second');
  };
  const independent = () => {
    collapsed.push('independent');
  };
  claimFileDrop(firstScope, first);
  claimFileDrop(secondScope, independent);
  claimFileDrop(firstScope, second);
  assert.deepEqual(collapsed, ['first']);
  assert.equal(ownsFileDrop(firstScope, first), false);
  releaseFileDrop(firstScope, first);
  assert.equal(ownsFileDrop(firstScope, second), true);
  assert.equal(ownsFileDrop(secondScope, independent), true);
  releaseFileDrop(firstScope, second);
  assert.equal(ownsFileDrop(firstScope, second), false);
});

await test('FileUpload ignores non-file or unowned drags and distinguishes disabled local and window targets', () => {
  assert.equal(fileDropIntent(['text/plain'], true, 'window'), 'ignore');
  assert.equal(fileDropIntent(['Files'], true, 'unowned-window'), 'ignore');
  assert.equal(fileDropIntent(['Files'], false, 'window'), 'end');
  assert.equal(fileDropIntent(['Files'], false, 'local'), 'reject');
  assert.equal(fileDropIntent(['text/plain', 'Files'], true, 'local'), 'accept');
  assert.equal(fileDropIntent(['Files'], true, 'window'), 'accept');
});

await test('FileUpload keeps nested drag state and distinguishes leave, expiry and cancellation', () => {
  assert.equal(fileDragAction('accept', 'dragenter'), 'dragenter');
  assert.equal(fileDragAction('accept', 'dragover'), 'dragover');
  assert.equal(fileDragAction('accept', 'drop'), 'cancel');
  assert.equal(fileDragAction('end', 'dragenter'), 'cancel');
  assert.equal(fileDragAction('reject', 'dragover'), 'cancel');
  const outer = nextFileDrag(idleFileDrag, 'dragenter');
  const inner = nextFileDrag(outer, 'dragenter');
  assert.equal(inner.message, 'ここにドロップできます。');
  assert.equal(nextFileDrag(inner, 'dragover'), inner);
  assert.deepEqual(nextFileDrag(inner, 'dragleave'), outer);
  const outside = { active: false, depth: 0, message: 'ドロップエリア外。' };
  assert.deepEqual(nextFileDrag(outer, 'dragleave'), outside);
  assert.deepEqual(nextFileDrag(inner, 'expire'), outside);
  assert.equal(nextFileDrag(inner, 'cancel'), idleFileDrag);
  assert.deepEqual(nextFileDrag(nextFileDrag(idleFileDrag, 'dragover'), 'dragleave'), outside);
  assert.equal(nextFileDrag(idleFileDrag, 'cancel'), idleFileDrag);
});
