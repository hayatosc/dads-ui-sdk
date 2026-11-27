import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const work = await mkdtemp(join(tmpdir(), 'dads-typecheck-'));
const output = join(root, '.artifacts/toolchain');
const results = [];
function check(label, cwd, bin, args, diagnostic) {
  const start = performance.now();
  const run = spawnSync(join(root, 'node_modules/.bin', bin), args, { cwd, env: { ...process.env, TSRS_FAST: '1', NO_COLOR: '1' }, encoding: 'utf8' });
  if (run.error) throw run.error;
  const milliseconds = Math.round(performance.now() - start);
  const log = run.stdout + run.stderr;
  if (diagnostic) { assert.ok(run.status !== null && run.status > 0, log); assert.match(log, diagnostic); }
  else assert.equal(run.status, 0, log);
  results.push({ label, milliseconds, status: run.status, log: log.trim() });
  console.log(`${label}: exit ${run.status}, ${milliseconds}ms`);
}
const tscArgs = ['--noEmit', '-p', 'tsconfig.json'];
const lintArgs = ['--type-aware', '--deny-warnings', '--config', join(root, '.oxlintrc.json'), 'probe.ts'];
try {
  await symlink(join(root, 'node_modules'), join(work, 'node_modules'), 'dir');
  await writeFile(join(work, 'tsconfig.json'), JSON.stringify({ extends: join(root, 'tsconfig.json'), include: ['probe.ts'] }));
  const probe = join(work, 'probe.ts');
  await writeFile(probe, 'declare function save(): Promise<void>;\nsave();\nexport const value: string = undefined;\n');
  check('fast compiler rejects undefined as string', work, 'tsrs', ['--fast', ...tscArgs], /TS2322/);
  check('type-aware lint rejects unhandled promise', work, 'oxlint', lintArgs, /no-floating-promises/);
  await writeFile(probe, 'declare function save(): Promise<void>;\nawait save();\nexport const value: string = "ready";\n');
  check('fixed probe passes fast compiler', work, 'tsrs', ['--fast', ...tscArgs]);
  check('fixed probe passes type-aware lint', work, 'oxlint', lintArgs);
  check('full repository, TypeScript', root, 'tsc', tscArgs);
  check('full repository, fast tsrs', root, 'tsrs', ['--fast', ...tscArgs]);
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'results.json'), JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, results }, null, 2) + '\n');
} finally {
  await rm(work, { recursive: true, force: true });
}
