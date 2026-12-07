import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

// `bun test` can answer a bare `node` spawn with Bun, and Bun accepts `(?i:)` groups.
const node = spawnSync('/usr/bin/which', ['node'], { encoding: 'utf8' }).stdout.trim();
import {
  componentRestrictions,
  foundationsRestrictions,
  restrictions,
} from '@dads-ui/oxlint-config';

const patterns = [...restrictions, ...componentRestrictions, ...foundationsRestrictions].map(
  (restriction) => (typeof restriction === 'string' ? restriction : restriction.pattern),
);

await test('restriction patterns compile where oxlint runs JS plugins', () => {
  const result = spawnSync(
    node,
    [
      '--input-type=module',
      '-e',
      `
        if (process.versions.bun) {
          console.error('Run this check with Node. Bun accepts (?i:) groups that oxlint\\'s JS plugins reject.');
          process.exit(2);
        }
        const chunks = [];
        for await (const chunk of process.stdin) chunks.push(chunk);
        const patterns = JSON.parse(Buffer.concat(chunks).toString());
        for (const pattern of patterns) {
          try {
            new RegExp(pattern);
          } catch (error) {
            console.error(pattern);
            console.error(error instanceof Error ? error.message : error);
            console.error(
              'Oxlint runs these patterns in Node, which rejects (?i:) groups. Write case-insensitivity with character classes.',
            );
            process.exit(1);
          }
        }
      `,
    ],
    { encoding: 'utf8', input: JSON.stringify(patterns) },
  );
  assert.equal(result.stderr, '', result.stderr);
  assert.equal(result.status, 0);
});
