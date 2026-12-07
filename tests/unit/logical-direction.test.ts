import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const logicalDirection = /to_(?:inline|block)-(?:start|end)/u;
const physicalShadow = /inset-shadow-\[(?!0(?:\.0+)?px)(?:-)?\d+(?:\.\d+)?px_0/u;
const logicalPadding = /(?:^|[\s'"`])p[se]-/u;
const mirroredShadow = /rtl:inset-shadow-\[-/u;

function cnBodies(source: string) {
  const bodies: string[] = [];
  for (let index = 0; index < source.length; index += 1) {
    if (source.slice(index, index + 3) !== 'cn(') continue;
    const previous = source[index - 1];
    if (previous && /[\w$]/u.test(previous)) continue;
    let depth = 1;
    let body = '';
    index += 3;
    while (index < source.length && depth > 0) {
      const char = source[index] ?? '';
      if (char === "'" || char === '"' || char === '`') {
        body += char;
        index += 1;
        while (index < source.length && source[index] !== char) {
          const current = source[index] ?? '';
          body += current;
          index += 1;
          if (current === '\\' && index < source.length) {
            body += source[index] ?? '';
            index += 1;
          }
        }
        body += source[index] ?? '';
        index += 1;
        continue;
      }
      if (char === '(') depth += 1;
      else if (char === ')') {
        depth -= 1;
        if (depth === 0) break;
      }
      body += char;
      index += 1;
    }
    bodies.push(body);
  }
  return bodies;
}

function directionProblems(classText: string) {
  const problems: string[] = [];
  if (logicalDirection.test(classText))
    problems.push(
      'Use to left or to right, with an rtl: twin. linear-gradient ignores to inline-start, to inline-end, to block-start, and to block-end.',
    );
  if (
    physicalShadow.test(classText) &&
    logicalPadding.test(classText) &&
    !mirroredShadow.test(classText)
  )
    problems.push(
      'Add rtl:inset-shadow-[-Npx_0_0_0]. ps- and pe- do not move a horizontal inset-shadow.',
    );
  return problems;
}

void test('gradients and inset shadows stay physical and mirrored', () => {
  const problems: string[] = [];
  for (const name of readdirSync('packages/styles/src')) {
    if (!name.endsWith('.styles.ts')) continue;
    const source = readFileSync(join('packages/styles/src', name), 'utf8');
    if (logicalDirection.test(source))
      problems.push(`${name}: ${directionProblems(source)[0] ?? 'logical direction'}`);
    for (const body of cnBodies(source))
      for (const problem of directionProblems(body)) {
        if (problem.startsWith('Add rtl:')) problems.push(`${name}: ${problem}`);
      }
  }
  assert.deepEqual(problems, []);

  const gradient =
    'before:[background:linear-gradient(to_inline-end,var(--color-neutral-opacity-gray-400),transparent)]';
  assert.match(directionProblems(gradient)[0] ?? '', /to left or to right/);
  const stripe = 'border-2 ps-6 inset-shadow-[8px_0_0_0] md:ps-10 md:inset-shadow-[16px_0_0_0]';
  assert.match(directionProblems(stripe)[0] ?? '', /rtl:inset-shadow-/);
  assert.deepEqual(
    directionProblems("cn('ps-6', 'inset-shadow-[8px_0_0_0]', 'rtl:inset-shadow-[-8px_0_0_0]')"),
    [],
  );
});
