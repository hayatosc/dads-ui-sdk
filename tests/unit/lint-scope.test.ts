import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';

await test(
  'cn tests may merge non-DADS classes, while components may not use them',
  { timeout: 120_000 },
  () => {
    const suffix = `${process.pid}-${Date.now()}`;
    const merge = "cn('font-[600]', 'font-[family-name:var(--f)]', 'font-700')";
    const files = {
      test: `tests/unit/lint-scope-${suffix}.ts`,
      component: `packages/styles/src/lint-scope-${suffix}.ts`,
    };
    writeFileSync(
      files.test,
      `import { cn } from '@dads-ui/styles/dads-cn';\n\nexport const merged = ${merge};\n`,
    );
    writeFileSync(
      files.component,
      `import { cn } from './dads-cn';\n\nexport const merged = ${merge};\n`,
    );
    try {
      const result = spawnSync(
        'node_modules/.bin/oxlint-vize',
        [
          '-c',
          'oxlint.config.ts',
          '--deny-warnings',
          '--format',
          'unix',
          files.test,
          files.component,
        ],
        { encoding: 'utf8', env: { ...process.env, TSRS_FAST: '1' } },
      );
      const reported = (path: string) =>
        result.stdout.split('\n').filter((line) => line.startsWith(path));
      assert.deepEqual(reported(files.test), [], result.stdout);
      assert.ok(
        reported(files.component).some((line) => line.includes('no-restricted-classes')),
        result.stdout,
      );
    } finally {
      rmSync(files.test, { force: true });
      rmSync(files.component, { force: true });
    }
  },
);
