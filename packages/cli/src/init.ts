import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { copyItems } from './add.ts';
import {
  configFile,
  defaultComponentsDir,
  defaultRegistry,
  parseConfig,
  readConfig,
  writeConfig,
  type DadsConfig,
} from './config.ts';
import { resolveCommand } from 'package-manager-detector';
import { detectPackageManager, installPackages, missingPackages } from './package-manager.ts';
import type { Framework } from './schema.ts';

export interface InitOptions {
  cwd: string;
  framework?: Framework;
  registry?: string;
  components?: string;
  css?: string;
  install?: boolean;
  /** Sets up again over an existing dads.json, keeping its values unless overridden. */
  force?: boolean;
  /** Asked when dads.json exists and `force` is unset. */
  confirmReplaceConfig?: () => Promise<boolean>;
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

// Vitest's own lookup order; a vitest.config of any of these takes precedence over vite.config.
const configFiles = (name: string) =>
  ['.ts', '.mts', '.cts', '.js', '.mjs', '.cjs'].map((extension) => `${name}${extension}`);

const oxlintConfigs = [
  'oxlint.config.ts',
  'oxlint.config.mts',
  'oxlint.config.js',
  'oxlint.config.mjs',
  '.oxlintrc.json',
  '.oxlintrc.jsonc',
];

function oxlintConfig(entryPoint: string, components: string) {
  return `import dads from '@dads-ui/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [dads({ entryPoint: '${entryPoint}', components: '${components}' })],
  ignorePatterns: ['dist/**', 'node_modules/**'],
});
`;
}

/** An invalid previous dads.json is replaced wholesale rather than blocking a forced setup. */
function previousConfig(cwd: string) {
  try {
    return readConfig(cwd);
  } catch {
    return undefined;
  }
}

export async function init({
  cwd,
  framework,
  registry,
  components,
  css,
  install = true,
  force = false,
  confirmReplaceConfig,
  log = console.log,
}: InitOptions) {
  if (!existsSync(cwd)) throw new Error(`${cwd} does not exist`);
  readManifest(cwd);
  let previous: DadsConfig | undefined;
  if (existsSync(join(cwd, configFile))) {
    if (!force && !(await confirmReplaceConfig?.()))
      throw new Error(`${configFile} already exists; rerun with --force to set up again`);
    previous = previousConfig(cwd);
  }
  if (css !== undefined && !existsSync(join(cwd, css))) throw new Error(`${css} does not exist`);
  // Validate before writing anything, so a bad --components cannot leave files behind.
  const config = parseConfig({
    framework: framework ?? previous?.framework ?? detectFramework(cwd),
    registry: registry ?? previous?.registry ?? defaultRegistry,
    components: components ?? previous?.components ?? defaultComponentsDir,
  });

  const copied = await copyItems({
    cwd,
    config,
    names: ['dads-theme', 'dads-testing'],
    requested: false,
    log,
  });

  const stylesheet = css ?? cssCandidates.find((path) => existsSync(join(cwd, path)));
  const theme = posix(join(config.components, 'dads-theme', 'dads-theme.css'));
  if (stylesheet) {
    const path = join(cwd, stylesheet);
    let specifier = posix(relative(dirname(path), join(cwd, theme)));
    if (!specifier.startsWith('.')) specifier = `./${specifier}`;
    const current = readFileSync(path, 'utf8');
    const wired = wireStylesheet(current, `@import '${specifier}';`);
    if (wired === current) log(`${stylesheet} already imports the DADS theme.`);
    else if (wired) {
      writeFileSync(path, wired);
      log(`Imported the DADS theme in ${stylesheet}.`);
    } else
      log(`${stylesheet} has no \`@import 'tailwindcss';\`; import ${theme} after it yourself.`);
  } else log(`Import ${theme} after \`@import 'tailwindcss';\` in your global stylesheet.`);

  const existingVitest = configFiles('vitest.config').find((file) => existsSync(join(cwd, file)));
  const include = `${posix(config.components)}/**/*.test.{ts,tsx}`;
  if (existingVitest) {
    log(
      `${existingVitest} exists; enable browser mode with Playwright and include '${include}'${
        stylesheet ? ` with setupFiles ['./${stylesheet}']` : ''
      }.`,
    );
  } else {
    const viteConfig = configFiles('vite.config').find((file) => existsSync(join(cwd, file)));
    writeFileSync(join(cwd, 'vitest.config.ts'), vitestConfig(viteConfig, include, stylesheet));
    log('Wrote vitest.config.ts (browser mode, Chromium).');
  }

  const existingOxlint = oxlintConfigs.find((file) => existsSync(join(cwd, file)));
  let lintScript: string | undefined;
  if (existingOxlint)
    log(
      `${existingOxlint} exists; extend it with dads() from @dads-ui/oxlint-config to lint classes against DADS.`,
    );
  else if (stylesheet) {
    writeFileSync(
      join(cwd, 'oxlint.config.ts'),
      oxlintConfig(posix(stylesheet), posix(config.components)),
    );
    log('Wrote oxlint.config.ts (DADS class rules).');
    lintScript = 'oxlint -c oxlint.config.ts';
  } else log('Lint classes against DADS by extending dads() from @dads-ui/oxlint-config.');

  const manifest = readManifest(cwd);
  const scripts =
    typeof manifest.scripts === 'object' && manifest.scripts !== null
      ? { ...manifest.scripts }
      : {};
  const added = Object.entries({
    'test:dads': `vitest run ${posix(config.components)}`,
    'lint:dads': lintScript,
  }).filter((entry): entry is [string, string] => entry[1] !== undefined && !(entry[0] in scripts));
  if (added.length) {
    writeFileSync(
      join(cwd, 'package.json'),
      `${JSON.stringify({ ...manifest, scripts: { ...scripts, ...Object.fromEntries(added) } }, null, 2)}\n`,
    );
    log(
      `Added the ${added.map(([name]) => name).join(' and ')} script${added.length > 1 ? 's' : ''}.`,
    );
  }

  // Written last so that an interrupted setup can simply be run again.
  writeConfig(cwd, config);
  log(`Wrote ${configFile}.`);

  const packages = {
    runtime: copied.runtime,
    dev: missingPackages(cwd, [...copied.index.devDependencies, ...copied.dev]).filter(
      (spec) => !copied.runtime.includes(spec),
    ),
  };
  const agent = await detectPackageManager(cwd);
  if (install) installPackages(cwd, agent, packages);
  else if (packages.runtime.length || packages.dev.length)
    log(
      `Install these packages yourself:\n  ${[...packages.runtime, ...packages.dev.map((spec) => `${spec} (dev)`)].join('\n  ')}`,
    );
  const browser = resolveCommand(agent, 'execute-local', ['playwright', 'install', 'chromium']);
  log(
    `Next: install the test browser with \`${browser ? [browser.command, ...browser.args].join(' ') : 'npx playwright install chromium'}\`, then \`dads add button\`.`,
  );
  return config;
}
