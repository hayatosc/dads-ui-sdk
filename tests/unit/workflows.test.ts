import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = '.github/workflows';

await test('every workflow sets its token permissions instead of the repository default', () => {
  const files = readdirSync(dir).filter((name) => /\.ya?ml$/u.test(name));
  assert.ok(files.length > 0);
  for (const file of files)
    assert.match(readFileSync(join(dir, file), 'utf8'), /^permissions:/mu, file);
});
