import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { add } from '../../packages/cli/src/add';
import { diff, unifiedDiff } from '../../packages/cli/src/diff';
import { list } from '../../packages/cli/src/list';
import { runCli } from '../../packages/cli/src/commands';
import { init, wireStylesheet } from '../../packages/cli/src/init';
import { planInstall, writePlan } from '../../packages/cli/src/install';
import { registryClient } from '../../packages/cli/src/registry-client';
import { detectPackageManager, installCommand } from '../../packages/cli/src/package-manager';
import { parseRegistryItem } from '../../packages/cli/src/schema';
import { buildRegistry } from '../../scripts/registry';

const registry = mkdtempSync(join(tmpdir(), 'dads-registry-'));
process.on('exit', () => rmSync(registry, { recursive: true, force: true }));
for (const framework of ['react', 'vue'] as const) {
  const { index, items } = buildRegistry(framework);
  mkdirSync(join(registry, framework));
  writeFileSync(join(registry, framework, 'registry.json'), JSON.stringify(index));
  for (const item of items)
    writeFileSync(join(registry, framework, `${item.name}.json`), JSON.stringify(item));
}

function project(framework: 'react' | 'vue') {
  const dir = mkdtempSync(join(tmpdir(), 'dads-app-'));
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'app', dependencies: { [framework]: '*' } }),
  );
  writeFileSync(
    join(dir, 'dads.json'),
    JSON.stringify({ framework, registry, components: 'src/components/dads' }),
  );
  return dir;
}

const quiet = () => undefined;

await test('add writes the component, its contract test and its dependencies per item directory', async () => {
  for (const framework of ['react', 'vue'] as const) {
    const cwd = project(framework);
    try {
      const result = await add({ cwd, names: ['button'], install: false, log: quiet });
      const testFile = framework === 'react' ? 'button.test.tsx' : 'button.test.ts';
      for (const path of [
        `button/${testFile}`,
        'button/index.ts',
        'dads-theme/dads-theme.css',
        'dads-theme/tailwind.css',
        'dads-theme/tokens.css',
        'dads-testing/dads-testing.ts',
        'notices/dads-notices.css',
      ])
        assert.ok(existsSync(join(cwd, 'src/components/dads', path)), `${framework}: ${path}`);
      assert.equal(result.items[0], 'button');
      assert.deepEqual(result.runtime, ['cn@0.5.2']);
      assert.ok(result.dev.some((spec) => spec.startsWith('vitest@')));

      const again = await add({ cwd, names: ['button'], install: false, log: quiet });
      assert.deepEqual(again.written, []);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }
});

await test('edited files of a requested component block the whole install unless overwritten', async () => {
  const cwd = project('react');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    const source = join(cwd, 'src/components/dads/button/button.tsx');
    const contract = join(cwd, 'src/components/dads/button/button.test.tsx');
    writeFileSync(source, '// edited\n');
    rmSync(contract);
    await assert.rejects(
      add({ cwd, names: ['button'], install: false, log: quiet }),
      /src\/components\/dads\/button\/button\.tsx/,
    );
    assert.equal(existsSync(contract), false, 'a blocked install must not write any file');

    const declined = add({
      cwd,
      names: ['button'],
      install: false,
      log: quiet,
      confirmOverwrite: async () => false,
    });
    await assert.rejects(declined, /--overwrite/);

    await add({
      cwd,
      names: ['button'],
      install: false,
      log: quiet,
      confirmOverwrite: async () => true,
    });
    assert.notEqual(readFileSync(source, 'utf8'), '// edited\n');
    assert.ok(existsSync(contract));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('edited dependency files are kept when another component is added', async () => {
  const cwd = project('vue');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    const theme = join(cwd, 'src/components/dads/dads-theme/dads-theme.css');
    writeFileSync(theme, '/* customised */\n');
    const result = await add({ cwd, names: ['checkbox'], install: false, log: quiet });
    assert.equal(readFileSync(theme, 'utf8'), '/* customised */\n');
    assert.deepEqual(
      result.kept.map((file) => file.path),
      ['src/components/dads/dads-theme/dads-theme.css'],
    );
    assert.ok(existsSync(join(cwd, 'src/components/dads/checkbox/Checkbox.vue')));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('confirming the listed files replaces only those, not edited dependency files', async () => {
  const cwd = project('vue');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    const theme = join(cwd, 'src/components/dads/dads-theme/dads-theme.css');
    const button = join(cwd, 'src/components/dads/button/index.ts');
    writeFileSync(theme, '/* customised */\n');
    writeFileSync(button, '// edited\n');
    let asked: readonly string[] = [];
    const result = await add({
      cwd,
      names: ['button'],
      install: false,
      log: quiet,
      confirmOverwrite: async (paths) => {
        asked = paths;
        return true;
      },
    });
    assert.deepEqual(asked, ['src/components/dads/button/index.ts']);
    assert.notEqual(readFileSync(button, 'utf8'), '// edited\n');
    assert.equal(readFileSync(theme, 'utf8'), '/* customised */\n');
    assert.deepEqual(
      result.kept.map((file) => file.path),
      ['src/components/dads/dads-theme/dads-theme.css'],
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a failed write rolls back the files and directories it created', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dads-rollback-'));
  try {
    writeFileSync(join(cwd, 'blocker'), '');
    const item = (name: string, path: string) =>
      parseRegistryItem({
        name,
        framework: 'react',
        kind: 'lib',
        title: name,
        description: name,
        registryDependencies: [],
        dependencies: [],
        devDependencies: [],
        files: [{ path, role: 'source', content: name }],
      });
    const plan = planInstall(cwd, '.', [item('first', 'a.ts'), item('blocker', 'b.ts')], new Set());
    assert.throws(() => writePlan(plan, false));
    assert.equal(existsSync(join(cwd, 'first')), false);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a CRLF checkout of unedited files is neither a diff nor a conflict', async () => {
  const cwd = project('react');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    const file = join(cwd, 'src/components/dads/button/button.tsx');
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'));
    const lines: string[] = [];
    const results = await diff({ cwd, names: ['button'], log: (line) => lines.push(line) });
    assert.deepEqual(results[0]?.changed, [], lines.join('\n'));
    const again = await add({ cwd, names: ['button'], install: false, log: quiet });
    assert.deepEqual(again.written, []);
    const edited = unifiedDiff('x.ts', 'keep\r\nold\r\n', 'keep\nnew\n');
    assert.doesNotMatch(edited, /^[-+]keep/mu);
    assert.match(edited, /^-old$/mu);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('init refuses a components directory outside the project before writing anything', async () => {
  // The project sits inside a directory the test owns, so an escape would land where it can look.
  const sandbox = mkdtempSync(join(tmpdir(), 'dads-sandbox-'));
  try {
    const outside = join(sandbox, 'outside');
    mkdirSync(outside);
    for (const components of [
      outside,
      '../escape',
      'a/../../escape',
      'C:\\dads',
      'C:../escape',
      'c:escape',
      '.',
    ]) {
      const cwd = join(sandbox, 'app');
      mkdirSync(cwd);
      writeFileSync(
        join(cwd, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { react: '*' } }),
      );
      try {
        await assert.rejects(
          init({ cwd, framework: 'react', registry, components, install: false, log: quiet }),
          /components must be a relative directory inside the project/u,
          components,
        );
        assert.deepEqual(readdirSync(cwd), ['package.json'], components);
      } finally {
        rmSync(cwd, { recursive: true, force: true });
      }
      assert.deepEqual(readdirSync(sandbox), ['outside'], components);
      assert.deepEqual(readdirSync(outside), [], components);
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});

await test('registry items cannot write outside their item directory', () => {
  for (const path of ['../escape.ts', '/abs.ts', 'a/../../b.ts', 'a\\b.ts'])
    assert.throws(
      () =>
        parseRegistryItem({
          name: 'x',
          framework: 'vue',
          kind: 'lib',
          title: 'x',
          description: 'x',
          registryDependencies: [],
          dependencies: [],
          devDependencies: [],
          files: [{ path, role: 'source', content: '' }],
        }),
      /unsafe path/,
      path,
    );
});

await test('registry package specs must be exact name@semver pins', () => {
  const item = (spec: string) =>
    parseRegistryItem({
      name: 'x',
      framework: 'react',
      kind: 'lib',
      title: 'x',
      description: 'x',
      registryDependencies: [],
      dependencies: [spec],
      devDependencies: [],
      files: [],
    });
  for (const spec of ['cn@0.5.2', '@ui-sdk/core@0.1.0-beta.17', 'a.b_c@1.2.3+build.5'])
    assert.doesNotThrow(() => item(spec), spec);
  for (const spec of [
    'cn@1.0.0&calc',
    'cn@1|whoami',
    'cn@1.0.0;calc',
    'cn@file:../evil',
    'cn@npm:evil@1.0.0',
    'cn@https://evil.test/e.tgz',
    'cn@github:evil/evil',
    'cn@^1.0.0',
    'cn@latest',
    'cn@1.0.0"',
  ])
    assert.throws(() => item(spec), /Invalid registry/, spec);
});

await test('init records the framework, installs the theme and wires the stylesheet and tests', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
  try {
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ name: 'app', dependencies: { vue: '*' } }),
    );
    writeFileSync(join(cwd, 'vite.config.ts'), 'export default {};\n');
    mkdirSync(join(cwd, 'src'));
    writeFileSync(join(cwd, 'src/style.css'), "@import 'tailwindcss';\n\nbody { margin: 0; }\n");
    await init({ cwd, registry, install: false, log: quiet });

    assert.deepEqual(JSON.parse(readFileSync(join(cwd, 'dads.json'), 'utf8')), {
      framework: 'vue',
      registry,
      components: 'src/components/dads',
    });
    assert.ok(existsSync(join(cwd, 'src/components/dads/dads-theme/dads-theme.css')));
    assert.equal(
      readFileSync(join(cwd, 'src/style.css'), 'utf8'),
      "@layer ui-sdk, theme, base, components, utilities;\n@import 'tailwindcss';\n@import './components/dads/dads-theme/dads-theme.css';\n\nbody { margin: 0; }\n",
    );
    const vitest = readFileSync(join(cwd, 'vitest.config.ts'), 'utf8');
    assert.match(vitest, /import viteConfig from '\.\/vite\.config\.ts';/);
    assert.match(vitest, /include: \['src\/components\/dads\/\*\*\/\*\.test\.\{ts,tsx\}'\]/);
    assert.match(vitest, /setupFiles: \['\.\/src\/style\.css'\]/);
    const manifest: unknown = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
    assert.deepEqual(manifest, {
      name: 'app',
      dependencies: { vue: '*' },
      scripts: {
        'test:dads': 'vitest run src/components/dads',
        'lint:dads': 'oxlint -c oxlint.config.ts',
      },
    });
    assert.match(
      readFileSync(join(cwd, 'oxlint.config.ts'), 'utf8'),
      /extends: \[dads\(\{ entryPoint: 'src\/style\.css', components: 'src\/components\/dads' \}\)\]/,
    );
    await assert.rejects(
      init({ cwd, registry, install: false, log: quiet }),
      /already exists; rerun with --force/,
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('init finds every Vitest and Vite config extension Vitest itself loads', async () => {
  for (const [file, expect] of [
    ['vitest.config.mjs', undefined],
    ['vitest.config.cjs', undefined],
    ['vitest.config.cts', undefined],
    ['vite.config.cjs', "import viteConfig from './vite.config.cjs';"],
    ['vite.config.cts', "import viteConfig from './vite.config.cts';"],
  ] as const) {
    const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
    try {
      writeFileSync(
        join(cwd, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { react: '*' } }),
      );
      writeFileSync(join(cwd, file), 'module.exports = {};\n');
      const lines: string[] = [];
      await init({ cwd, registry, install: false, log: (line) => lines.push(line) });
      const written = join(cwd, 'vitest.config.ts');
      if (expect === undefined) {
        // A new vitest.config.ts would take precedence over the app's own config.
        assert.equal(existsSync(written), false, file);
        assert.ok(
          lines.some((line) => line.startsWith(`${file} exists`)),
          file,
        );
      } else assert.ok(readFileSync(written, 'utf8').includes(expect), file);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }
});

await test('init keeps the package.json byte order mark, indentation and line endings', async () => {
  for (const [label, before] of [
    ['bom and tabs', '\uFEFF{\n\t"name": "app",\n\t"dependencies": {\n\t\t"react": "*"\n\t}\n}\n'],
    [
      'four spaces and CRLF',
      '{\r\n    "name": "app",\r\n    "dependencies": {\r\n        "react": "*"\r\n    }\r\n}\r\n',
    ],
  ] as const) {
    const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
    try {
      writeFileSync(join(cwd, 'package.json'), before);
      await init({ cwd, registry, install: false, log: quiet });
      const after = readFileSync(join(cwd, 'package.json'), 'utf8');
      const scripts = { 'test:dads': 'vitest run src/components/dads' };
      const newline = before.includes('\r\n') ? '\r\n' : '\n';
      const indent = before.includes('\t') ? '\t' : '    ';
      const expected = `${before.startsWith('\uFEFF') ? '\uFEFF' : ''}${JSON.stringify(
        { name: 'app', dependencies: { react: '*' }, scripts },
        null,
        indent,
      ).replaceAll('\n', newline)}${newline}`;
      assert.equal(after, expected, label);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }
});

await test('an interrupted init leaves no dads.json and can simply run again', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
  const partial = mkdtempSync(join(tmpdir(), 'dads-partial-'));
  try {
    cpSync(registry, partial, { recursive: true });
    rmSync(join(partial, 'react/dads-testing.json'));
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ name: 'app', dependencies: { react: '*' } }),
    );
    await assert.rejects(
      init({ cwd, registry: partial, install: false, log: quiet }),
      /dads-testing\.json/,
    );
    assert.equal(existsSync(join(cwd, 'dads.json')), false);
    assert.equal(existsSync(join(cwd, 'src')), false, 'nothing is copied when a download fails');
    await assert.rejects(
      init({ cwd, registry, css: 'src/missing.css', install: false, log: quiet }),
      /src\/missing\.css does not exist/,
    );

    await init({ cwd, registry, install: false, log: quiet });
    assert.ok(existsSync(join(cwd, 'dads.json')));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
    rmSync(partial, { recursive: true, force: true });
  }
});

await test('a forced init keeps dads.json values and the edited theme', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
  try {
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ name: 'app', dependencies: { vue: '*' } }),
    );
    await init({ cwd, registry, components: 'src/ui', install: false, log: quiet });
    const tokens = join(cwd, 'src/ui/dads-theme/tokens.css');
    writeFileSync(tokens, ':root { --color-primitive-blue-900: #0017c1; }\n');

    let asked = false;
    await assert.rejects(
      init({
        cwd,
        registry,
        install: false,
        log: quiet,
        confirmReplaceConfig: async () => ((asked = true), false),
      }),
      /--force/,
    );
    assert.ok(asked);
    await init({ cwd, registry, force: true, install: false, log: quiet });
    assert.equal(JSON.parse(readFileSync(join(cwd, 'dads.json'), 'utf8')).components, 'src/ui');
    assert.equal(readFileSync(tokens, 'utf8'), ':root { --color-primitive-blue-900: #0017c1; }\n');
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a forced init into a new directory moves what init wrote and keeps what the app edited', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dads-init-'));
  try {
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ name: 'app', dependencies: { react: '*' } }),
    );
    mkdirSync(join(cwd, 'src'));
    writeFileSync(join(cwd, 'src/index.css'), "@import 'tailwindcss';\n");
    await init({ cwd, registry, install: false, log: quiet });
    await init({ cwd, registry, components: 'src/ui', force: true, install: false, log: quiet });

    const read = (path: string) => readFileSync(join(cwd, path), 'utf8');
    assert.equal(
      read('src/index.css'),
      "@layer ui-sdk, theme, base, components, utilities;\n@import 'tailwindcss';\n@import './ui/dads-theme/dads-theme.css';\n",
    );
    assert.match(read('vitest.config.ts'), /include: \['src\/ui\/\*\*\/\*\.test\.\{ts,tsx\}'\]/u);
    assert.doesNotMatch(read('vitest.config.ts'), /components\/dads/u);
    assert.match(read('oxlint.config.ts'), /components: 'src\/ui'/u);
    const manifest: unknown = JSON.parse(read('package.json'));
    assert.deepEqual(manifest, {
      name: 'app',
      dependencies: { react: '*' },
      scripts: { 'test:dads': 'vitest run src/ui', 'lint:dads': 'oxlint -c oxlint.config.ts' },
    });

    writeFileSync(join(cwd, 'vitest.config.ts'), `// edited\n${read('vitest.config.ts')}`);
    const lines: string[] = [];
    await init({
      cwd,
      registry,
      components: 'src/dads',
      force: true,
      install: false,
      log: (line) => lines.push(line),
    });
    assert.match(read('vitest.config.ts'), /^\/\/ edited\n/u);
    assert.ok(lines.some((line) => line.includes("include 'src/dads/**/*.test.{ts,tsx}'")));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('unknown component names fail before any download and suggest close names', async () => {
  const cwd = project('react');
  try {
    await assert.rejects(
      add({ cwd, names: ['buton', 'checkbox'], install: false, log: quiet }),
      /buton \(did you mean button\?\)/,
    );
    assert.equal(existsSync(join(cwd, 'src')), false);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a dry run reports the plan without writing files', async () => {
  const cwd = project('vue');
  const lines: string[] = [];
  try {
    const result = await add({
      cwd,
      names: ['button'],
      dryRun: true,
      log: (line) => lines.push(line),
    });
    assert.equal(existsSync(join(cwd, 'src')), false);
    assert.deepEqual(result.written, []);
    assert.ok(lines.some((line) => line.startsWith('Would create')));
    assert.ok(lines.some((line) => line.includes('cn@0.5.2')));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('remote registry failures name the URL and the cause', async () => {
  const server = createServer((request, response) => {
    const path = request.url ?? '/';
    if (path.startsWith('/ok/')) {
      const file = join(registry, path.slice('/ok/'.length));
      if (existsSync(file)) {
        response.writeHead(200, { 'content-type': 'application/json' });
        response.end(readFileSync(file));
        return;
      }
    }
    if (path.startsWith('/private/')) response.writeHead(401).end();
    else if (path.startsWith('/html/')) response.writeHead(200).end('<!doctype html>');
    else response.writeHead(404).end();
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  assert.ok(address !== null && typeof address === 'object');
  const { port } = address;
  const cwd = project('react');
  try {
    const at = (base: string) => {
      writeFileSync(
        join(cwd, 'dads.json'),
        JSON.stringify({ framework: 'react', registry: `http://127.0.0.1:${port}/${base}` }),
      );
      return add({ cwd, names: ['button'], install: false, log: quiet });
    };
    await assert.rejects(
      at('missing'),
      /answered 404 Not Found for http:\S+\/react\/registry\.json/,
    );
    await assert.rejects(at('private'), /refused \S+ \(401\)/);
    await assert.rejects(at('html'), /did not return JSON/);
    const result = await at('ok');
    assert.equal(result.items[0], 'button');
    // URL schemes are case-insensitive.
    const upper = await registryClient(`HTTP://127.0.0.1:${port}/ok`, 'react', cwd).index();
    assert.equal(upper.framework, 'react');
    server.closeAllConnections();
    server.close();
    await assert.rejects(at('ok'), /Could not reach the registry/);
  } finally {
    server.close();
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a file: registry URL reads the directory and other schemes are refused', async () => {
  const cwd = project('react');
  try {
    const index = await registryClient(pathToFileURL(registry).href, 'react', cwd).index();
    assert.equal(index.framework, 'react');
    for (const base of ['ftp://example.com/r', 'git+https://example.com/r'])
      assert.throws(() => registryClient(base, 'react', cwd), /Unsupported registry URL/u, base);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('a failed package install names the commands left to run', async () => {
  const cwd = project('react');
  const path = process.env.PATH;
  try {
    writeFileSync(join(cwd, 'package-lock.json'), '{}');
    process.env.PATH = '';
    await assert.rejects(
      add({ cwd, names: ['button'], log: quiet }),
      /The files are in place; finish with:\n {2}npm i -E --no-audit --no-fund cn@0\.5\.2\n {2}npm i -E -D/,
    );
    assert.ok(existsSync(join(cwd, 'src/components/dads/button/button.tsx')));
  } finally {
    process.env.PATH = path;
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('stylesheet wiring is idempotent and needs a Tailwind import', () => {
  const theme = "@import './dads-theme.css';";
  const once = wireStylesheet('@import "tailwindcss";\n', theme);
  assert.equal(
    once,
    `@layer ui-sdk, theme, base, components, utilities;\n@import "tailwindcss";\n${theme}\n`,
  );
  assert.equal(wireStylesheet(once ?? '', theme), once);
  assert.equal(wireStylesheet('body {}\n', theme), undefined);
});

await test('the command line maps add arguments and rejects a missing component name', async () => {
  const cwd = project('vue');
  const log = console.log;
  console.log = quiet;
  try {
    await runCli(['add', 'button', 'checkbox', '--no-install', '--cwd', cwd]);
    for (const path of ['button/Button.vue', 'checkbox/Checkbox.vue'])
      assert.ok(existsSync(join(cwd, 'src/components/dads', path)), path);
    await assert.rejects(runCli(['add', '--cwd', cwd]), /Name at least one component/);
    await assert.rejects(runCli(['init', '--framework', 'svelte', '--cwd', cwd]), AggregateError);
  } finally {
    console.log = log;
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('the package manager comes from the project, then the running agent, then npm', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dads-pm-'));
  const agent = process.env.npm_config_user_agent;
  try {
    const app = join(dir, 'app');
    mkdirSync(app);
    writeFileSync(join(app, 'package.json'), '{}');
    delete process.env.npm_config_user_agent;
    assert.equal(await detectPackageManager(app), 'npm');
    process.env.npm_config_user_agent = 'bun/1.4.5 npm/? node/v24.0.0 linux x64';
    assert.equal(await detectPackageManager(app), 'bun');
    writeFileSync(join(dir, 'pnpm-lock.yaml'), '');
    assert.equal(await detectPackageManager(app), 'pnpm');
    writeFileSync(join(app, 'package.json'), JSON.stringify({ packageManager: 'yarn@4.5.0' }));
    assert.equal(await detectPackageManager(app), 'yarn@berry');
  } finally {
    if (agent === undefined) delete process.env.npm_config_user_agent;
    else process.env.npm_config_user_agent = agent;
    rmSync(dir, { recursive: true, force: true });
  }
});

await test('packages install at exact versions with each package manager', () => {
  const line = (...args: Parameters<typeof installCommand>) => {
    const { command, args: rest } = installCommand(...args);
    return [command, ...rest].join(' ');
  };
  assert.equal(line('npm', ['cn@0.5.2'], false), 'npm i -E --no-audit --no-fund cn@0.5.2');
  assert.equal(line('pnpm', ['vitest@5.1.2'], true), 'pnpm add -E -D vitest@5.1.2');
  assert.equal(line('yarn@berry', ['vitest@5.1.2'], true), 'yarn add -E -D vitest@5.1.2');
  assert.equal(line('bun', ['vitest@5.1.2'], true), 'bun add --exact --dev vitest@5.1.2');
  assert.throws(
    () => installCommand('deno', ['cn@0.5.2'], false),
    /cannot install packages with deno/,
  );
});

await test('list marks installed components and add --all installs every component', async () => {
  const cwd = project('react');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    const listed = await list({ cwd, log: quiet });
    assert.ok(listed.length > 40);
    assert.ok(
      listed.every((item) => item.name !== 'dads-theme'),
      'libraries are not listed',
    );
    assert.deepEqual(
      listed.filter((item) => item.installed).map((item) => item.name),
      ['button'],
    );

    await add({ cwd, names: [], all: true, install: false, log: quiet });
    assert.ok((await list({ cwd, log: quiet })).every((item) => item.installed));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('diff summarises installed items and prints a unified diff for named ones', async () => {
  const cwd = project('vue');
  try {
    await add({ cwd, names: ['button'], install: false, log: quiet });
    assert.ok((await diff({ cwd, names: [], log: quiet })).every((item) => !item.changed.length));

    const source = join(cwd, 'src/components/dads/button/index.ts');
    writeFileSync(source, `// edited\n${readFileSync(source, 'utf8')}`);
    rmSync(join(cwd, 'src/components/dads/dads-theme/tokens.css'));
    const summary = await diff({ cwd, names: [], log: quiet });
    assert.deepEqual(summary.find((item) => item.name === 'button')?.changed, [
      'src/components/dads/button/index.ts',
    ]);
    assert.deepEqual(summary.find((item) => item.name === 'dads-theme')?.missing, [
      'src/components/dads/dads-theme/tokens.css',
    ]);

    const lines: string[] = [];
    await diff({ cwd, names: ['button'], log: (line) => lines.push(line) });
    assert.match(lines.join('\n'), /^-\/\/ edited$/m);
    await assert.rejects(diff({ cwd, names: ['buton'], log: quiet }), /did you mean button/);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

await test('unified diffs count hunk lines on both sides', () => {
  assert.equal(unifiedDiff('a.ts', 'a\nb\nc\n', 'a\nb\nc\n'), '');
  assert.equal(
    unifiedDiff('a.ts', 'a\nb\n', 'a\nc\n'),
    ['--- a.ts (local)', '+++ a.ts (registry)', '@@ -1,2 +1,2 @@', ' a', '-b', '+c'].join('\n'),
  );
  assert.equal(
    unifiedDiff('a.ts', 'one\ntwo\nthree', 'one\n2\nthree\nfour'),
    [
      '--- a.ts (local)',
      '+++ a.ts (registry)',
      '@@ -1,3 +1,4 @@',
      ' one',
      '-two',
      '+2',
      ' three',
      '+four',
    ].join('\n'),
  );
});

await test('unified diffs show a missing final newline and an empty file', () => {
  // planInstall reports these files as changed, so the diff must not come out empty.
  assert.equal(
    unifiedDiff('a.ts', 'a\nb', 'a\nb\n'),
    [
      '--- a.ts (local)',
      '+++ a.ts (registry)',
      '@@ -1,2 +1,2 @@',
      ' a',
      '-b',
      '\\ No newline at end of file',
      '+b',
    ].join('\n'),
  );
  assert.equal(
    unifiedDiff('a.ts', '', 'a\n'),
    ['--- a.ts (local)', '+++ a.ts (registry)', '@@ -0,0 +1,1 @@', '+a'].join('\n'),
  );
  assert.equal(
    unifiedDiff('a.ts', 'a\r\n', ''),
    ['--- a.ts (local)', '+++ a.ts (registry)', '@@ -1,1 +0,0 @@', '-a'].join('\n'),
  );
});
