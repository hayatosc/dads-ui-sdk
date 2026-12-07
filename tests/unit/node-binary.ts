import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';

let cached: string | undefined;

export function nodeBinary(): string {
  if (cached) return cached;
  const seen = new Set<string>();
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    const candidate = join(dir, 'node');
    if (!dir || seen.has(candidate) || !existsSync(candidate)) continue;
    seen.add(candidate);
    const probe = spawnSync(candidate, ['-p', 'process.versions.bun ? "bun" : "node"'], {
      encoding: 'utf8',
    });
    if (probe.stdout.trim() === 'node') {
      cached = candidate;
      return candidate;
    }
  }
  throw new Error(
    'Oxlint runs these patterns in Node, which rejects (?i:) groups. No Node binary was on PATH.',
  );
}

export function pathWithNode(binary: string): NodeJS.ProcessEnv {
  return { ...process.env, PATH: `${dirname(binary)}${delimiter}${process.env.PATH ?? ''}` };
}
