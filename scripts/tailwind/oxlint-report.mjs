import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export async function runOxlintVize(args) {
  const bun = globalThis.Bun;
  if (!bun) throw new Error('Reading an Oxlint report needs Bun.spawn.');
  const outPath = path.join(os.tmpdir(), `oxlint-report-${randomUUID()}`);
  const errPath = path.join(os.tmpdir(), `oxlint-report-${randomUUID()}.err`);
  const proc = bun.spawn(['./node_modules/.bin/oxlint-vize', ...args], {
    stdin: 'ignore',
    stdout: bun.file(outPath),
    stderr: bun.file(errPath),
  });
  const status = await proc.exited;
  const stdout = fs.readFileSync(outPath, 'utf8');
  const stderr = fs.readFileSync(errPath, 'utf8');
  fs.rmSync(outPath, { force: true });
  fs.rmSync(errPath, { force: true });
  return { stdout, stderr, status };
}
