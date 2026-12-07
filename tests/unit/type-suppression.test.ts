import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const names = ['vue-ignore', 'vue-expect-error', 'ts-expect-error', 'ts-ignore'] as const;
const banned = new RegExp(`@(${names.join('|')})\\b`, 'gu');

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

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return /\.(?:vue|ts|tsx|mjs|js)$/u.test(entry.name) ? [path] : [];
  });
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
  assert.deepEqual(suppressionComments('const ignored = value;'), []);
});
