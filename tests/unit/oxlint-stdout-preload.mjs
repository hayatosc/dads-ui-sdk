import childProcess from 'node:child_process';
import { closeSync, openSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';

const original = childProcess.spawn;

childProcess.spawn = function spawn(command, args, options = {}) {
  const argv = Array.isArray(args) ? args : [];
  const targetsOxlint = argv.some(
    (arg) => typeof arg === 'string' && /[/\\]oxlint[/\\]bin[/\\]oxlint$/.test(arg),
  );
  if (!targetsOxlint) return original.call(this, command, args, options);

  const report = join(tmpdir(), `oxlint-inner-${process.pid}-${Math.random().toString(16).slice(2)}.json`);
  const fd = openSync(report, 'w');
  const stdio = Array.isArray(options.stdio) ? [...options.stdio] : ['ignore', 'pipe', 'pipe'];
  stdio[1] = fd;
  const child = original.call(this, command, argv, { ...options, stdio });
  const stdout = new Readable({ read() {} });
  Object.defineProperty(child, 'stdout', { configurable: true, value: stdout });
  child.prependListener('close', () => {
    closeSync(fd);
    const data = readFileSync(report);
    rmSync(report, { force: true });
    stdout.push(data);
    stdout.push(null);
  });
  return child;
};
