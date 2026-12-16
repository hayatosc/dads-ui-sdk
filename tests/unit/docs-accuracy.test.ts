import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildRegistry } from '../../scripts/registry';

const docs = (name: string) => readFileSync(`apps/docs/content/docs/${name}.mdx`, 'utf8');

await test('the CLI reference lists every option each command accepts', () => {
  const reference = docs('cli');
  for (const command of ['init', 'add', 'list', 'diff']) {
    const help = execFileSync('bun', ['packages/cli/src/cli.ts', command, '--help'], {
      encoding: 'utf8',
    });
    const options = [...help.matchAll(/^\s+(?:-\w, )?(--[\w-]+)/gmu)].flatMap(([, option]) =>
      option && option !== '--help' && option !== '--version' ? [option] : [],
    );
    const start = reference.indexOf(`## ${command}\n`);
    const end = reference.indexOf('\n## ', start + 1);
    const section = reference.slice(start, end === -1 ? undefined : end);
    assert.ok(start !== -1, command);
    // gunshi prints a negatable boolean as its positive form.
    const missing = options.filter(
      (option) =>
        !section.includes(`\`${option}`) && !section.includes(`\`--no-${option.slice(2)}`),
    );
    assert.deepEqual(missing, [], command);
  }
});

await test('the installation tree shows every directory that init and add button create', () => {
  const tree = docs('installation').match(/```txt\n(src\/components\/dads\/\n[\s\S]*?)```/u)?.[1];
  assert.ok(tree);
  const shown = [...tree.matchAll(/^[├└]── ([\w-]+)\/(?:\s+#.*)?$/gmu)]
    .flatMap(([, dir]) => (dir ? [dir] : []))
    .sort((a, b) => a.localeCompare(b));
  const { items } = buildRegistry('react');
  const installed = new Set<string>();
  const visit = (name: string) => {
    if (installed.has(name)) return;
    installed.add(name);
    for (const dependency of items.find((item) => item.name === name)?.registryDependencies ?? [])
      visit(dependency);
  };
  for (const name of ['dads-theme', 'dads-testing', 'button']) visit(name);
  assert.deepEqual(
    shown,
    [...installed].sort((a, b) => a.localeCompare(b)),
  );
});

await test('every sample the docs show is type-checked against the real props', () => {
  // The docs show demos first and examples as a fallback, for both frameworks.
  const vue = readFileSync('packages/vue/tsconfig.json', 'utf8');
  for (const dir of ['demos', 'examples'])
    assert.ok(vue.includes(`"../../apps/docs/src/${dir}/vue/**/*.vue"`), `vue ${dir}`);
  assert.match(readFileSync('apps/docs/tsconfig.json', 'utf8'), /"include": \[[^\]]*"src"/u);
});

await test('the init and install docs describe what the CLI does', () => {
  // init writes oxlint.config.ts and lint:dads only for a stylesheet it found (the lint entry point).
  for (const page of ['cli', 'installation'])
    assert.match(docs(page), /スタイルシートが見つかったときは[^。\n]*`oxlint\.config\.ts`/u, page);
  // --no-install prints the packages to install, not commands.
  for (const row of docs('cli').matchAll(/^\| `--no-install` +\|([^|]+)\|$/gmu))
    assert.match(row[1] ?? '', /導入するパッケージを表示/u);
  // A configured project only sets up again with --force outside a terminal.
  assert.doesNotMatch(docs('updating'), /`--css src\/app\.css` のように指定して実行し直す/u);
  assert.match(docs('updating'), /`dads init --force --css src\/app\.css`/u);
});
