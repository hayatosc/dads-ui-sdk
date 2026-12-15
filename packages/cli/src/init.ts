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
import { readManifest, writeManifest } from './manifest.ts';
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
  const names = listedPackages(readManifest(cwd).data);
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

  // A forced init into another directory updates only what an earlier init wrote unchanged.
  const moved =
    previous && previous.components !== config.components ? previous.components : undefined;
  const stylesheet = css ?? cssCandidates.find((path) => existsSync(join(cwd, path)));
  const themeOf = (dir: string) => posix(join(dir, 'dads-theme', 'dads-theme.css'));
  const theme = themeOf(config.components);
  if (stylesheet) {
    const path = join(cwd, stylesheet);
    const themeImport = (dir: string) => {
      const specifier = posix(relative(dirname(path), join(cwd, themeOf(dir))));
      return `@import '${specifier.startsWith('.') ? specifier : `./${specifier}`}';`;
    };
    let current = readFileSync(path, 'utf8');
    const original = current;
    if (moved) current = current.replace(themeImport(moved), themeImport(config.components));
    const wired = wireStylesheet(current, themeImport(config.components));
    if (wired !== undefined && wired !== original && wired === current) {
      writeFileSync(path, wired);
      log(`Moved the DADS theme import in ${stylesheet}.`);
    } else if (wired === original) log(`${stylesheet} already imports the DADS theme.`);
    else if (wired) {
      writeFileSync(path, wired);
      log(`Imported the DADS theme in ${stylesheet}.`);
    } else
      log(`${stylesheet} has no \`@import 'tailwindcss';\`; import ${theme} after it yourself.`);
  } else log(`Import ${theme} after \`@import 'tailwindcss';\` in your global stylesheet.`);

  const existingVitest = configFiles('vitest.config').find((file) => existsSync(join(cwd, file)));
  const includeOf = (dir: string) => `${posix(dir)}/**/*.test.{ts,tsx}`;
  const include = includeOf(config.components);
  const viteConfig = configFiles('vite.config').find((file) => existsSync(join(cwd, file)));
  const ownVitest =
    existingVitest === 'vitest.config.ts' &&
    moved !== undefined &&
    readFileSync(join(cwd, existingVitest), 'utf8') ===
      vitestConfig(viteConfig, includeOf(moved), stylesheet);
  if (ownVitest) {
    writeFileSync(join(cwd, 'vitest.config.ts'), vitestConfig(viteConfig, include, stylesheet));
    log(`Pointed vitest.config.ts at ${posix(config.components)}.`);
  } else if (existingVitest) {
    log(
      `${existingVitest} exists; enable browser mode with Playwright and include '${include}'${
        stylesheet ? ` with setupFiles ['./${stylesheet}']` : ''
      }.`,
    );
  } else {
    writeFileSync(join(cwd, 'vitest.config.ts'), vitestConfig(viteConfig, include, stylesheet));
    log('Wrote vitest.config.ts (browser mode, Chromium).');
  }

  const existingOxlint = oxlintConfigs.find((file) => existsSync(join(cwd, file)));
  let lintScript: string | undefined;
  if (
    existingOxlint === 'oxlint.config.ts' &&
    moved !== undefined &&
    stylesheet &&
    readFileSync(join(cwd, existingOxlint), 'utf8') ===
      oxlintConfig(posix(stylesheet), posix(moved))
  ) {
    writeFileSync(
      join(cwd, 'oxlint.config.ts'),
      oxlintConfig(posix(stylesheet), posix(config.components)),
    );
    log(`Pointed oxlint.config.ts at ${posix(config.components)}.`);
  } else if (existingOxlint)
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
  const scripts: Record<string, unknown> =
    typeof manifest.data.scripts === 'object' && manifest.data.scripts !== null
      ? { ...manifest.data.scripts }
      : {};
  if (moved && scripts['test:dads'] === `vitest run ${posix(moved)}`) delete scripts['test:dads'];
  const added = Object.entries({
    'test:dads': `vitest run ${posix(config.components)}`,
    'lint:dads': lintScript,
  }).filter((entry): entry is [string, string] => entry[1] !== undefined && !(entry[0] in scripts));
  if (added.length) {
    writeManifest(cwd, {
      ...manifest,
      data: { ...manifest.data, scripts: { ...scripts, ...Object.fromEntries(added) } },
    });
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
