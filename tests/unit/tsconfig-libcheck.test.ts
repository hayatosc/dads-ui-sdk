import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const reasons = new Map([
  ['packages/cli/tsconfig.json', /gunshi/],
  ['apps/docs/tsconfig.json', /miniflare|wrangler|fumadocs/],
]);

function tsconfigs(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.source')
      return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return tsconfigs(path);
    return entry.name.startsWith('tsconfig') && entry.name.endsWith('.json') ? [path] : [];
  });
}

function skipsLibraryCheck(config: unknown) {
  if (typeof config !== 'object' || config === null || !('compilerOptions' in config)) return false;
  const options = config.compilerOptions;
  return (
    typeof options === 'object' &&
    options !== null &&
    'skipLibCheck' in options &&
    options.skipLibCheck === true
  );
}

function withoutComments(source: string) {
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, '');
}

await test('skipLibCheck stays on the configs whose dependencies TypeScript 7.1 rejects', () => {
  const check = readFileSync('package.json', 'utf8');
  assert.match(
    check,
    /tsrs --fast --noEmit -p packages\/cli\/tsconfig\.json/,
    'Typecheck the CLI with packages/cli/tsconfig.json. That project is the one that may skip library checks for gunshi.',
  );
  for (const path of tsconfigs('.')) {
    const source = readFileSync(path, 'utf8');
    const config: unknown = JSON.parse(withoutComments(source));
    if (!skipsLibraryCheck(config)) continue;
    const reason = reasons.get(path);
    assert.ok(
      reason,
      `${path} sets skipLibCheck. TypeScript 7.1 only rejects gunshi (TS2344), so keep the flag on packages/cli/tsconfig.json. apps/docs/tsconfig.json keeps it for miniflare, wrangler, and fumadocs. Do not put it back on the root tsconfig.json.`,
    );
    assert.match(
      source,
      reason,
      `${path} must name why skipLibCheck is set (${reason}). A bare flag gets copied into the next config.`,
    );
  }
});
