import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { searchIconPath } from '../../packages/styles/src/icons.styles.ts';

const arcParameters = 7;

/**
 * Why a static SVG path is not drawable. Elliptical arcs take seven numbers
 * (rx ry rotation large-arc sweep x y) and radii cannot be negative. The Vue
 * search mark lost a space in 53d1410 (`6-6-6Z`) and the table-control copy
 * still used a negative radius (`6-6 6`). Share `searchIconPath` instead of
 * pasting the path into another component.
 */
function svgPathError(path: string): string | undefined {
  const tokens = svgTokens(path);
  let command: string | undefined;
  let index = 0;
  while (index < tokens.length) {
    const token = tokens[index];
    if (typeof token === 'string') {
      command = token;
      index++;
      if (!parameterCount.has(command.toUpperCase())) return `unknown command ${command}`;
      if (command.toUpperCase() === 'Z') {
        if (typeof tokens[index] === 'number') return 'number after Z';
        continue;
      }
    }
    if (command === undefined) return 'number before a command';
    const count = parameterCount.get(command.toUpperCase()) ?? 0;
    if (index + count > tokens.length)
      return `${command} needs ${count} numbers and has ${tokens.length - index} left`;
    const parameters = numericParameters(tokens.slice(index, index + count));
    if (!parameters) return `${command} is interrupted by another command`;
    if (command.toUpperCase() === 'A') {
      const [rx, ry, , largeArc, sweep] = parameters;
      if (rx === undefined || ry === undefined || rx < 0 || ry < 0)
        return `negative arc radius ${rx}, ${ry}`;
      if (largeArc !== 0 && largeArc !== 1) return `large-arc flag ${largeArc} is not 0 or 1`;
      if (sweep !== 0 && sweep !== 1) return `sweep flag ${sweep} is not 0 or 1`;
    }
    index += count;
  }
  return undefined;
}

const parameterCount = new Map([
  ['M', 2],
  ['L', 2],
  ['H', 1],
  ['V', 1],
  ['C', 6],
  ['S', 4],
  ['Q', 4],
  ['T', 2],
  ['A', arcParameters],
  ['Z', 0],
]);

function numericParameters(tokens: (string | number)[]): number[] | undefined {
  const numbers: number[] = [];
  for (const token of tokens) {
    if (typeof token !== 'number') return undefined;
    numbers.push(token);
  }
  return numbers;
}

function svgTokens(path: string): (string | number)[] {
  const tokens: (string | number)[] = [];
  const number = /[+-]?(?:\d*\.\d+|\d+)(?:[eE][+-]?\d+)?/y;
  for (let index = 0; index < path.length;) {
    const character = path[index];
    if (character === undefined) break;
    if (/[\s,]/.test(character)) {
      index++;
      continue;
    }
    if (/[a-z]/i.test(character)) {
      tokens.push(character);
      index++;
      continue;
    }
    number.lastIndex = index;
    const match = number.exec(path);
    if (!match) return [`invalid token at ${index}`];
    tokens.push(Number(match[0]));
    index = number.lastIndex;
  }
  return tokens;
}

// The path Vue shipped in 53d1410, before the missing arc parameters were restored.
const droppedArcSpace =
  'm21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6-6-6Z';
// The path Vue table-control has carried since 9bc013f.
const negativeArcRadius =
  'm21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6-6 6 0 0 1-6-6Z';

await test('the shared search icon parses, and the two historical copies do not', () => {
  assert.equal(svgPathError(searchIconPath), undefined);
  assert.match(svgPathError(droppedArcSpace) ?? '', /needs 7 numbers/);
  assert.match(svgPathError(negativeArcRadius) ?? '', /negative arc radius/);
});

const attribute = /(?<![:\w])d=(?:"([^"]+)"|'([^']+)')/g;

function staticPaths(source: string) {
  return [...source.matchAll(attribute)].map((match) =>
    (match[1] ?? match[2] ?? '').replaceAll(/\s+/g, ' ').trim(),
  );
}

function filesUnder(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: 'utf8' }).flatMap((name) => {
    const path = join(directory, name);
    return /\.(?:tsx?|vue)$/.test(path) ? [path] : [];
  });
}

await test('every static icon path parses and matches across React and Vue', () => {
  for (const directory of ['packages', 'apps/docs/src']) {
    for (const path of filesUnder(directory)) {
      for (const icon of staticPaths(readFileSync(path, 'utf8'))) {
        const error = svgPathError(icon);
        assert.equal(
          error,
          undefined,
          `${path}: ${error}. An elliptical arc takes rx ry rotation large-arc sweep x y, with non-negative radii. Share searchIconPath instead of pasting a search path; Vue lost a space in 53d1410 and table-control kept a negative radius.`,
        );
      }
    }
  }

  const reactRoot = 'packages/react/src';
  for (const entry of readdirSync(reactRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const vueDir = join('packages/vue/src', entry.name);
    let vuePaths: string[] = [];
    try {
      vuePaths = filesUnder(vueDir).flatMap((path) => staticPaths(readFileSync(path, 'utf8')));
    } catch {
      continue;
    }
    const reactPaths = filesUnder(join(reactRoot, entry.name)).flatMap((path) =>
      staticPaths(readFileSync(path, 'utf8')),
    );
    assert.deepEqual(
      [...new Set(vuePaths)].sort(),
      [...new Set(reactPaths)].sort(),
      `${entry.name}: a static SVG path differs between React and Vue. Use the same d attribute, or one shared constant such as searchIconPath. The Vue table-control search icon drifted this way.`,
    );
  }
});
