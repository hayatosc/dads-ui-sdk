import { cli, define } from 'gunshi';
import { createInterface } from 'node:readline/promises';
import manifest from '../package.json' with { type: 'json' };
import { add } from './add.ts';
import { init } from './init.ts';
import { frameworks } from './schema.ts';

async function confirm(paths: readonly string[]) {
  if (!process.stdin.isTTY) return false;
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await prompt.question(
      `These files differ from the registry:\n${paths.map((path) => `  ${path}`).join('\n')}\nOverwrite them? (y/N) `,
    );
    return /^y(?:es)?$/i.test(answer.trim());
  } finally {
    prompt.close();
  }
}

const shared = {
  cwd: { type: 'string', description: 'Project root (default: the current directory)' },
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
    ...shared,
  },
  run: async ({ values }) => {
    await init({
      cwd: values.cwd ?? process.cwd(),
      install: values.install,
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
      required: true,
      description: 'Components to add, such as button',
    },
    overwrite: {
      type: 'boolean',
      description: 'Replace edited files of the requested components without asking',
    },
    ...shared,
  },
  run: async ({ values }) => {
    await add({
      cwd: values.cwd ?? process.cwd(),
      names: values.names,
      overwrite: values.overwrite ?? false,
      install: values.install,
      confirmOverwrite: confirm,
    });
  },
});

const entry = define({
  name: 'dads',
  internal: true,
  run: () => {
    throw new Error('Specify a command: dads init or dads add <component...>. See dads --help.');
  },
});

export function runCli(argv: string[]) {
  return cli(argv, entry, {
    name: 'dads',
    version: manifest.version,
    description: 'Copies DADS components into your app together with their contract tests.',
    subCommands: { init: initCommand, add: addCommand },
    renderHeader: null,
  });
}
