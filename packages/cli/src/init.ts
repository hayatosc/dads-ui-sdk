import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { add } from './add.ts';
import {
  configFile,
  defaultComponentsDir,
  defaultRegistry,
  writeConfig,
  type DadsConfig,
} from './config.ts';
import { resolveCommand } from 'package-manager-detector';
import { detectPackageManager, installPackages, missingPackages } from './package-manager.ts';
import { registryClient } from './registry-client.ts';
import type { Framework } from './schema.ts';

export interface InitOptions {
  cwd: string;
  framework?: Framework;
  registry?: string;
  components?: string;
  css?: string;
  install?: boolean;
  log?: (message: string) => void;
}

const cssCandidates = [
  'src/index.css',
  'src/style.css',
  'src/styles.css',
  'src/main.css',
  'src/app.css',
  'src/App.css',
  'src/assets/main.css',
  'app/globals.css',
  'src/app/globals.css',
];
const cascadeLayers = '@layer ui-sdk, theme, base, components, utilities;';
const tailwindImport = /^@import\s+(?:url\()?['"]tailwindcss['"]\)?[^;]*;\s*$/m;

function readManifest(cwd: string): Record<string, unknown> {
  const path = join(cwd, 'package.json');
  if (!existsSync(path)) throw new Error('package.json not found; run dads in your app root');
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
    throw new Error('package.json must contain an object');
  return { ...parsed };
}

function listedPackages(manifest: Record<string, unknown>) {
  const names = new Set<string>();
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
    const entries = manifest[field];
    if (typeof entries === 'object' && entries !== null)
      for (const name of Object.keys(entries)) names.add(name);
  }
  return names;
}

export function detectFramework(cwd: string): Framework {
  const names = listedPackages(readManifest(cwd));
  const found = (['react', 'vue'] as const).filter((name) => names.has(name));
  if (found.length === 1 && found[0]) return found[0];
  throw new Error('Could not tell React from Vue in package.json; pass --framework react|vue');
}

const posix = (path: string) => path.split(sep).join('/');

/** Adds the cascade order and the theme import next to the app's Tailwind import. */
export function wireStylesheet(css: string, themeImport: string) {
  const match = tailwindImport.exec(css);
  if (!match) return undefined;
  let next = css;
  if (!next.includes(themeImport)) {
    const end = match.index + match[0].trimEnd().length;
    next = `${next.slice(0, end)}\n${themeImport}${next.slice(end)}`;
  }
  if (!next.includes(cascadeLayers)) next = `${cascadeLayers}\n${next}`;
  return next;
}

function vitestConfig(viteConfig: string | undefined, include: string, setup: string | undefined) {
  const test = [
    'test: {',
    `  include: ['${include}'],`,
    ...(setup ? [`  setupFiles: ['./${setup}'],`] : []),
    '  browser: {',
    '    enabled: true,',
    '    headless: true,',
    '    provider: playwright(),',
    "    instances: [{ browser: 'chromium' }],",
    '  },',
    '},',
  ];
  const indent = (lines: string[], depth: number) =>
    lines.map((line) => `${' '.repeat(depth)}${line}`).join('\n');
  const header = "import { playwright } from '@vitest/browser-playwright';";
  if (!viteConfig)
    return `${header}
import { defineConfig } from 'vitest/config';

export default defineConfig({
${indent(test, 2)}
});
`;
  return `${header}
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './${viteConfig}';

export default mergeConfig(
  viteConfig,
  defineConfig({
${indent(test, 4)}
  }),
);
`;
}

export async function init({
  cwd,
  framework = detectFramework(cwd),
  registry = defaultRegistry,
  components = defaultComponentsDir,
  css,
  install = true,
  log = console.log,
}: InitOptions) {
  if (existsSync(join(cwd, configFile)))
    throw new Error(`${configFile} already exists; edit it or remove it to start over`);
  const config: DadsConfig = { framework, registry, components };
  const index = await registryClient(registry, framework, cwd).index();
  writeConfig(cwd, config);
  log(`  wrote ${configFile}`);

  await add({ cwd, names: ['dads-theme', 'dads-testing'], install: false, log });

  const stylesheet = css ?? cssCandidates.find((path) => existsSync(join(cwd, path)));
  const theme = posix(join(components, 'dads-theme', 'dads-theme.css'));
  if (stylesheet) {
    const path = join(cwd, stylesheet);
    let specifier = posix(relative(dirname(path), join(cwd, theme)));
    if (!specifier.startsWith('.')) specifier = `./${specifier}`;
    const wired = wireStylesheet(readFileSync(path, 'utf8'), `@import '${specifier}';`);
    if (wired) {
      writeFileSync(path, wired);
      log(`  imported the DADS theme in ${stylesheet}`);
    } else
      log(`  ${stylesheet} has no \`@import 'tailwindcss';\`; import ${theme} after it yourself`);
  } else log(`  import ${theme} after \`@import 'tailwindcss';\` in your global stylesheet`);

  const existingVitest = ['vitest.config.ts', 'vitest.config.mts', 'vitest.config.js'].find(
    (file) => existsSync(join(cwd, file)),
  );
  const include = `${posix(components)}/**/*.test.{ts,tsx}`;
  if (existingVitest) {
    log(
      `  ${existingVitest} exists; enable browser mode with Playwright and include '${include}'${
        stylesheet ? ` with setupFiles ['./${stylesheet}']` : ''
      }`,
    );
  } else {
    const viteConfig = [
      'vite.config.ts',
      'vite.config.mts',
      'vite.config.js',
      'vite.config.mjs',
    ].find((file) => existsSync(join(cwd, file)));
    writeFileSync(join(cwd, 'vitest.config.ts'), vitestConfig(viteConfig, include, stylesheet));
    log('  wrote vitest.config.ts (browser mode, Chromium)');
  }

  const manifest = readManifest(cwd);
  const scripts =
    typeof manifest.scripts === 'object' && manifest.scripts !== null
      ? { ...manifest.scripts }
      : {};
  if (!('test:dads' in scripts)) {
    writeFileSync(
      join(cwd, 'package.json'),
      `${JSON.stringify({ ...manifest, scripts: { ...scripts, 'test:dads': `vitest run ${posix(components)}` } }, null, 2)}\n`,
    );
    log('  added the test:dads script');
  }

  const dev = missingPackages(cwd, index.devDependencies);
  const agent = await detectPackageManager(cwd);
  if (install) installPackages(cwd, agent, dev, true);
  else if (dev.length) log(`Install these dev packages yourself:\n  ${dev.join('\n  ')}`);
  const browser = resolveCommand(agent, 'execute-local', ['playwright', 'install', 'chromium']);
  log(
    `Next: install the test browser with \`${browser ? [browser.command, ...browser.args].join(' ') : 'npx playwright install chromium'}\`, then \`dads add button\`.`,
  );
  return config;
}
