import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { buildRegistry } from '../../scripts/registry';

const root = '.artifacts/installed';

function compile(command: string, project: string) {
  const { status, stdout, stderr } = spawnSync(command, ['--noEmit', '-p', join(root, project)], {
    encoding: 'utf8',
  });
  assert.equal(status, 0, stdout + stderr);
}

await test(
  'every installed item type-checks on its own copies of the shared code',
  { timeout: 300_000 },
  () => {
    rmSync(root, { recursive: true, force: true });
    for (const framework of ['react', 'vue'] as const)
      for (const item of buildRegistry(framework).items)
        for (const file of item.files) {
          const path = join(root, framework, item.name, file.path);
          mkdirSync(dirname(path), { recursive: true });
          writeFileSync(path, file.content);
        }
    writeFileSync(
      join(root, 'tsconfig.react.json'),
      JSON.stringify({ extends: '../../tsconfig.json', include: ['react'], exclude: [] }),
    );
    writeFileSync(
      join(root, 'tsconfig.vue.json'),
      JSON.stringify({
        extends: '../../tsconfig.json',
        compilerOptions: { jsx: 'preserve', jsxImportSource: 'vue' },
        vueCompilerOptions: { target: 3.5 },
        include: ['vue/**/*.ts', 'vue/**/*.vue'],
        exclude: [],
      }),
    );
    compile('node_modules/.bin/tsrs', 'tsconfig.react.json');
    compile('packages/vue/node_modules/.bin/vue-tsc', 'tsconfig.vue.json');
  },
);
