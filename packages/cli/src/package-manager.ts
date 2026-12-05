import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun';

const lockfiles: [string, PackageManager][] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['yarn.lock', 'yarn'],
  ['package-lock.json', 'npm'],
];

export function detectPackageManager(cwd: string): PackageManager {
  for (let dir = cwd; ; dir = dirname(dir)) {
    for (const [file, manager] of lockfiles) if (existsSync(join(dir, file))) return manager;
    if (dirname(dir) === dir) break;
  }
  const agent = process.env.npm_config_user_agent ?? '';
  return (['pnpm', 'yarn', 'bun'] as const).find((name) => agent.startsWith(name)) ?? 'npm';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function packageName(spec: string) {
  return spec.slice(0, spec.lastIndexOf('@'));
}

/** Specs whose package the project's package.json does not list yet. */
export function missingPackages(cwd: string, specs: Iterable<string>) {
  const manifestPath = join(cwd, 'package.json');
  if (!existsSync(manifestPath)) throw new Error('package.json not found');
  const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const listed = new Set<string>();
  if (isRecord(manifest))
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies'] as const) {
      const entries = manifest[field];
      if (isRecord(entries)) for (const name of Object.keys(entries)) listed.add(name);
    }
  return [...new Set(specs)].filter((spec) => !listed.has(packageName(spec))).sort();
}

export function installPackages(
  cwd: string,
  manager: PackageManager,
  specs: readonly string[],
  dev: boolean,
) {
  if (!specs.length) return;
  const verb = manager === 'npm' ? 'install' : 'add';
  const devFlag = manager === 'bun' ? '--dev' : '-D';
  // Registry items pin exact versions; keep them exact instead of widening to a caret range.
  const exactFlag = manager === 'bun' ? '--exact' : '-E';
  const args = [verb, exactFlag, ...(dev ? [devFlag] : []), ...specs];
  const result = spawnSync(manager, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${manager} ${args.join(' ')} exited with ${result.status}`);
}
