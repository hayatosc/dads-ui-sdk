#!/usr/bin/env node
import { isArgsValidationError } from 'gunshi';
import { runCli } from './commands.ts';

runCli(process.argv.slice(2)).catch((error: unknown) => {
  // gunshi prints argument validation errors itself before rethrowing them.
  if (!isArgsValidationError(error)) console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
