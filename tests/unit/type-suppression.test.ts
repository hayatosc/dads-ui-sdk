import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const names = [
  'vue-ignore',
  'vue-expect-error',
  'ts-expect-error',
  'ts-ignore',
  'ts-nocheck',
] as const;
const banned = new RegExp(
  `@(?:${names.join('|')})\\b|\\b(?:oxlint|eslint)-disable(?:-next-line|-line)?\\b`,
  'gu',
);

function suppressionComments(source: string) {
  return source.split('\n').flatMap((line, index) => {
    const found = line.match(banned);
    if (!found) return [];
    return found.map(
      (comment) =>
        `${index + 1}: Remove ${comment}. Bind the attributes directly, or relay them through typedAttrs.`,
    );
  });
}

// Tracked files only: generated, gitignored files (routeTree.gen.ts, .source) carry their own pragmas.
function filesUnder(dir: string): string[] {
  return execFileSync('git', ['ls-files', dir], { encoding: 'utf8' })
    .split('\n')
    .filter((path) => /\.(?:vue|ts|tsx|mjs|js)$/u.test(path));
}

void test('source does not silence Vue or TypeScript diagnostics', () => {
  const problems = ['packages', 'apps', 'scripts', 'tests'].flatMap((dir) =>
    filesUnder(dir).flatMap((path) =>
      suppressionComments(readFileSync(path, 'utf8')).map((hit) => `${path}:${hit}`),
    ),
  );
  assert.deepEqual(problems, []);

  const historical = `interface ButtonProps extends /* @${'vue-ignore'} */ ButtonHTMLAttributes {`;
  const gaps = suppressionComments(historical);
  assert.equal(gaps.length, 1);
  assert.match(gaps[0] ?? '', new RegExp(`Remove @${'vue-ignore'}`));
  assert.match(
    suppressionComments(`<!-- @${'vue-expect-error'} the model -->`)[0] ?? '',
    /typedAttrs/,
  );
  assert.equal(suppressionComments(`// ${'oxlint'}-disable-next-line no-explicit-any`).length, 1);
  assert.deepEqual(suppressionComments('const ignored = value;'), []);
});
