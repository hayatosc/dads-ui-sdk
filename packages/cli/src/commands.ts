import { cli, define } from 'gunshi';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import manifest from '../package.json' with { type: 'json' };
import { add } from './add.ts';
import { diff } from './diff.ts';
import { init } from './init.ts';
import { list } from './list.ts';
import { frameworks } from './schema.ts';

/** Answers no without asking when nobody can answer, such as in CI. */
async function confirm(question: string) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return false;
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return /^y(?:es)?$/i.test((await prompt.question(`${question} (y/N) `)).trim());
  } finally {
    prompt.close();
  }
}

const shared = {
  cwd: {
    type: 'string',
    short: 'c',
    description: 'Project root (default: the current directory)',
  },
  install: {
    type: 'boolean',
    negatable: true,
    default: true,
    description: 'Install the npm packages the components need',
  },
} as const;

const initCommand = define({
  name: 'init',
  description: 'Set up dads.json, the DADS theme and a browser-mode Vitest config',
  args: {
    framework: {
      type: 'enum',
      choices: frameworks,
      description: 'Framework of the app (default: detected from package.json)',
    },
    registry: { type: 'string', description: 'Registry base URL or local directory' },
    components: {
      type: 'string',
      description: 'Directory that receives one directory per component',
    },
    css: { type: 'string', description: 'Global stylesheet that imports Tailwind CSS' },
    force: {
      type: 'boolean',
      short: 'f',
      description: 'Set up again over an existing dads.json without asking',
    },
    ...shared,
  },
  run: async ({ values }) => {
    await init({
      cwd: resolve(values.cwd ?? '.'),
      install: values.install,
      force: values.force ?? false,
      confirmReplaceConfig: () => confirm('dads.json already exists. Set up again?'),
      ...(values.framework && { framework: values.framework }),
      ...(values.registry && { registry: values.registry }),
      ...(values.components && { components: values.components }),
      ...(values.css && { css: values.css }),
    });
  },
});

const addCommand = define({
  name: 'add',
  description: 'Copy components and their DADS contract tests into the app',
  args: {
    names: {
      type: 'positional',
      multiple: true,
      description: 'Components to add, such as button',
    },
    all: {
      type: 'boolean',
      short: 'a',
      description: 'Add every component in the registry',
    },
    overwrite: {
      type: 'boolean',
      short: 'o',
      description: 'Replace edited files of the components and their dependencies without asking',
    },
    'dry-run': {
      type: 'boolean',
      description: 'Show what would change without writing files or installing packages',
    },
    ...shared,
  },
  run: async ({ values }) => {
    await add({
      cwd: resolve(values.cwd ?? '.'),
      names: values.names ?? [],
      all: values.all ?? false,
      overwrite: values.overwrite ?? false,
      dryRun: values['dry-run'] ?? false,
      install: values.install,
      confirmOverwrite: (paths) =>
        confirm(
          `These files differ from the registry:\n${paths.map((path) => `  ${path}`).join('\n')}\nOverwrite them?`,
        ),
    });
  },
});

const cwdArg = { cwd: shared.cwd } as const;

const listCommand = define({
  name: 'list',
  description: 'List the registry components and mark the installed ones',
  args: {
    json: { type: 'boolean', description: 'Print the list as JSON' },
    ...cwdArg,
  },
  run: async ({ values }) => {
    await list({ cwd: resolve(values.cwd ?? '.'), json: values.json ?? false });
  },
});

const diffCommand = define({
  name: 'diff',
  description: 'Compare installed components with the registry',
  args: {
    names: {
      type: 'positional',
      multiple: true,
      description: 'Components to show a line diff for (default: summarise every installed one)',
    },
    ...cwdArg,
  },
  run: async ({ values }) => {
    await diff({ cwd: resolve(values.cwd ?? '.'), names: values.names ?? [] });
  },
});

const entry = define({
  name: 'dads',
  internal: true,
  run: () => {
    throw new Error(
      'Specify a command: dads init, dads add <component...>, dads list or dads diff. See dads --help.',
    );
  },
});

export function runCli(argv: string[]) {
  return cli(argv, entry, {
    name: 'dads',
    version: manifest.version,
    description: 'Copies DADS components into your app together with their contract tests.',
    subCommands: { init: initCommand, add: addCommand, list: listCommand, diff: diffCommand },
    renderHeader: null,
  });
}
