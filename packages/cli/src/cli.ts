#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { add } from './add.ts';
import { init } from './init.ts';
import { frameworks } from './schema.ts';

const usage = `Usage:
  dads init [--framework react|vue] [--registry <url|dir>] [--components <dir>] [--css <file>] [--no-install]
  dads add <component...> [--overwrite] [--no-install]

Components are copied with their DADS contract tests into one directory per component.`;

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

async function main(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      framework: { type: 'string' },
      registry: { type: 'string' },
      components: { type: 'string' },
      css: { type: 'string' },
      cwd: { type: 'string' },
      overwrite: { type: 'boolean', default: false },
      'no-install': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  const [command, ...rest] = positionals;
  const cwd = values.cwd ?? process.cwd();
  const install = !values['no-install'];
  if (values.help || !command) {
    console.log(usage);
    return;
  }
  if (command === 'init') {
    const framework = values.framework
      ? frameworks.find((option) => option === values.framework)
      : undefined;
    if (values.framework && !framework) throw new Error(`Unknown framework ${values.framework}`);
    await init({
      cwd,
      install,
      ...(framework && { framework }),
      ...(values.registry && { registry: values.registry }),
      ...(values.components && { components: values.components }),
      ...(values.css && { css: values.css }),
    });
    return;
  }
  if (command === 'add') {
    await add({
      cwd,
      names: rest,
      overwrite: values.overwrite,
      install,
      confirmOverwrite: confirm,
    });
    return;
  }
  throw new Error(`Unknown command ${command}\n\n${usage}`);
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
